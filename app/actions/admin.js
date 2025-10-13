'use server';

import { deleteFile } from '@/lib/fileUploader';
import connectToRouter from '@/lib/mikrotik';
import HotspotUser from '@/modals/hotspot-user-modal';
import MacAddress from '@/modals/mac-address-modal';
import User from '@/modals/user-modal';
import { revalidatePath } from 'next/cache';

export const updateHotspotUsersMacAddress = async () => {
    try {
        // Fetch all no macAddress hotspot users
        const getDataBaseHotspotUsers = await HotspotUser.find({
            $or: [
                { macAddress: { $exists: false } },
                {
                    macAddress: ''
                }
            ],
            status: 'active'
        }).lean();

        if (getDataBaseHotspotUsers.length === 0) {
            return {
                success: true,
                message: 'No users need MAC address updates'
            };
        }

        // Get all hotspot users from router in one call
        const conn = await connectToRouter();
        const allRouterUsers = await conn.write('/ip/hotspot/user/print');
        conn.close();

        // Create a map for quick lookup
        const routerUsersMap = {};
        allRouterUsers.forEach((user) => {
            routerUsersMap[user.name] = user;
        });

        // Prepare bulk operations
        const updateOperations = [];
        const macAddressesToCreate = [];

        // Process all users without making individual router calls
        for (const databaseHotspotUser of getDataBaseHotspotUsers) {
            const routerUser = routerUsersMap[databaseHotspotUser.username];
            const macAddress = routerUser?.['mac-address'];

            if (macAddress) {
                // Add to bulk update operations
                updateOperations.push({
                    updateOne: {
                        filter: { _id: databaseHotspotUser._id },
                        update: { $set: { macAddress } }
                    }
                });

                // Check if MAC address already exists
                const existingMacAddress = await MacAddress.exists({ macAddress });
                if (!existingMacAddress) {
                    macAddressesToCreate.push({
                        hotspotUserId: databaseHotspotUser._id,
                        userId: databaseHotspotUser.userId,
                        macAddress
                    });
                }
            }
        }

        // Execute bulk operations
        if (updateOperations.length > 0) {
            await HotspotUser.bulkWrite(updateOperations);
        }

        // Create new MAC addresses in bulk if needed
        if (macAddressesToCreate.length > 0) {
            await MacAddress.insertMany(macAddressesToCreate);
        }

        // revalidatePath
        revalidatePath('/');

        return {
            success: true,
            message: `Updated ${updateOperations.length} MAC addresses successfully`
        };
    } catch (error) {
        console.error('Error updating MAC addresses:', error);
        throw new Error(error);
    }
};

export const userPhotoDelete = async (userId, publicId) => {
    try {
        const deleted = await deleteFile(publicId);
        if (deleted.result === 'ok') {
            await User.findByIdAndUpdate(userId, { profilePhoto: null });

            revalidatePath('/');

            return {
                success: true,
                message: 'User profile photo deleted successfully'
            };
        }
    } catch (error) {
        throw new Error(error);
    }
};

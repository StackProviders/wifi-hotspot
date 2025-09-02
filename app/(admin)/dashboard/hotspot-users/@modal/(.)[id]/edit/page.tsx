import { getHotspotUserById } from '@/queries/hotspotUser';
import Modal from './_components/Modal';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ id: string }>;
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { id } = await params;
  const editHotspotUser = JSON.parse(await getHotspotUserById(id));

  return {
    title: `${editHotspotUser?.userId?.name} - Wifi Hotspot`,
    openGraph: {
      images: [editHotspotUser?.userId?.profilePhoto?.url]
    }
  };
};

const EditModalPage = async ({ params }: Props) => {
  const { id } = await params;
  const editHotspotUser = JSON.parse(await getHotspotUserById(id));
  return (
    <>
      <Modal editHotspotUser={editHotspotUser} />
    </>
  );
};

export default EditModalPage;
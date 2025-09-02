import BreadcrumbSection from '@/components/globals/Breadcrumb/BreadcrumbSection';
import CreateAddPackageForm from '../../_components/CreateAddPackageForm';
import { getHotspotServerProfile } from '@/queries/mikrotik';
import { getPackageById } from '@/queries/package';
import type { Metadata } from 'next';

// MetaData
export const metadata: Metadata = {
  title: 'Edit Package - Wifi Hotspot',
  description: 'Explore || Add || Build || Share'
};

const items = [
  {
    label: 'Dashboard',
    href: '/dashboard'
  },
  {
    label: 'Packages',
    href: '/dashboard/packages'
  },
  {
    label: 'Edit',
    current: true
  }
];

type Props = {
  params: Promise<{ id: string }>;
};

const PackageEditPage = async ({ params }: Props) => {
  const { id } = await params;
  const getPackage = await getPackageById(id);
  const serverProfile = await getHotspotServerProfile();
  const modifiedServerProfile = serverProfile?.map((server: any) => {
    return {
      name: server.name
    };
  });

  const modifiedPackages = {
    ...getPackage,
    price: getPackage?.price.toString(),
    validity: getPackage?.validity.toString()
  };

  return (
    <div>
      <BreadcrumbSection items={items} />
      <div className='flex items-center justify-center max-w-5xl p-6 mx-auto mt-5 rounded-lg md:mt-16'>
        <div className='w-full max-w-full bg-background/10'>
          <CreateAddPackageForm
            defaultValueData={modifiedPackages}
            serverProfile={modifiedServerProfile}
            isEditing={true}
          />
        </div>
      </div>
    </div>
  );
};

export default PackageEditPage;
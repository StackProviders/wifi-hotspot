import { getHotspotUserById } from '@/queries/hotspotUser';
import Modal from './_components/Modal';

type Props = {
  params: Promise<{ id: string }>;
};

const HotSpotUserDetailsModal = async ({ params }: Props) => {
  const { id } = await params;
  const hotspotUser = JSON.parse(await getHotspotUserById(id));
  return (
    <div>
      <Modal hotspotUser={hotspotUser} />
    </div>
  );
};

export default HotSpotUserDetailsModal;
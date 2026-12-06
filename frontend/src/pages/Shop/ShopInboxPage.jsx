import { useSelector } from "react-redux";
import DashBoardHeader from "../../components/Shop/Layout/DashBoardHeader";
import DashBoardSideBar from "../../components/Shop/Layout/DashBoardSideBar";
import ChatBox from "../../components/Chat/ChatBox";

const ShopInboxPage = () => {
  const { seller } = useSelector((state) => state.seller);

  return (
    <div className="min-h-screen bg-[#FAFBFF]">
      <DashBoardHeader />
      <div className="flex">
        <DashBoardSideBar active="messages" />
        <main className="flex-1 min-w-0 ml-[64px] lg:ml-0 p-4 sm:p-6 lg:p-8">
          <ChatBox currentUserId={seller?._id} role="seller" />
        </main>
      </div>
    </div>
  );
};

export default ShopInboxPage;

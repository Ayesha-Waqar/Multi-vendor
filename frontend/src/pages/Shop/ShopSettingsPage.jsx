import DashBoardHeader from "../../components/Shop/Layout/DashBoardHeader";
import DashBoardSideBar from "../../components/Shop/Layout/DashBoardSideBar";
import ShopSettings from "../../components/Shop/Layout/ShopSettings";

const ShopSettingsPage = () => {
  return (
    <div className="min-h-screen bg-[#FAFBFF]">
      <DashBoardHeader />
      <div className="flex">
        <DashBoardSideBar active="settings" />
        <main className="flex-1 min-w-0 ml-[64px] lg:ml-0 p-4 sm:p-6 lg:p-8">
          <ShopSettings />
        </main>
      </div>
    </div>
  );
};

export default ShopSettingsPage;

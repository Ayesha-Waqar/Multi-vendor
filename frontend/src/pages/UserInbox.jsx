import { useSelector } from "react-redux";
import Header from "../components/Layout/Header";
import ChatBox from "../components/Chat/ChatBox";

const UserInbox = () => {
  const { user } = useSelector((state) => state.user);

  return (
    <>
      <Header />
      <div className="min-h-screen bg-sky-50 py-6 px-4">
        <div className="max-w-6xl mx-auto">
          <ChatBox currentUserId={user?._id} role="user" />
        </div>
      </div>
    </>
  );
};

export default UserInbox;

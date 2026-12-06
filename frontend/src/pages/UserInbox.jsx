import { useSelector } from "react-redux";
import Header from "../components/Layout/Header";
import ChatBox from "../components/Chat/ChatBox";

const UserInbox = () => {
  const { user } = useSelector((state) => state.user);

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-blue-50 to-white py-6 px-4">
        <div className="max-w-6xl mx-auto">
          <ChatBox currentUserId={user?._id} role="user" />
        </div>
      </div>
    </>
  );
};

export default UserInbox;

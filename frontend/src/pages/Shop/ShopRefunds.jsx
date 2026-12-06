import DashBoardHeader from '../../components/Shop/Layout/DashBoardHeader'
import DashBoardSideBar from '../../components/Shop/Layout/DashBoardSideBar'
import ShowRefunds from "../../components/Shop/Layout/ShowRefunds.jsx"
const ShopRefunds = () => {
   return (
   <>
   <DashBoardHeader/>
   <div className="flex">

  <DashBoardSideBar
    active="refunds"
  />

  <main
    className="
      flex-1
      min-w-0

      ml-[64px]
      lg:ml-0

      p-4
      sm:p-6
      lg:p-8
    "
  >
    {/* Dashboard content */}
     <ShowRefunds/>
  </main>

</div>
  
   </>
  )
}

export default ShopRefunds
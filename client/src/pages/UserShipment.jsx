import { useLocation } from "react-router-dom";
import GuestShipping from "./GuestShipping";

function UserShipment() {
  const location = useLocation();

  const editShipment = location.state?.editShipment || null;

  return <GuestShipping isUser={true} editShipment={editShipment} />;
}

export default UserShipment;

import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import Button from "./Button";
import hotelsIcon from "../assets/icons/hotels.svg";
import "../styles.css";

const Navigation = () => {
  const { logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-brand">
          <img
            src={hotelsIcon}
            alt=""
            width="28"
            height="28"
            style={{
              verticalAlign: "middle",
              marginRight: "8px",
              marginBottom: "4px",
            }}
          />
          Hotel Admin
        </Link>
        <Button variant="logout" onClick={logout}>
          Sign Out
        </Button>
      </div>
    </nav>
  );
};

export default Navigation;

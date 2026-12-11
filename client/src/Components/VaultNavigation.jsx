import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import { Link, NavLink } from 'react-router-dom';
import {
    FiHome,
    FiGrid,
    FiPlusCircle,
    FiBarChart2,
    FiCompass
} from 'react-icons/fi';
import { IoGameControllerOutline } from 'react-icons/io5';

const VaultNavigation = () => {
    return (
        <Navbar
            variant="dark"
            expand="lg"
            className="vault-navbar"
            collapseOnSelect
        >
            <Container>
                <Navbar.Brand as={Link} to="/">
                    <IoGameControllerOutline className="brand-icon" />

                    <span>
                        Game<span className="brand-accent">Vault</span>
                    </span>
                </Navbar.Brand>

                <Navbar.Toggle aria-controls="vault-navigation" />

                <Navbar.Collapse id="vault-navigation">
                    <Nav className="ms-auto">
                        <Nav.Link as={NavLink} to="/" end eventKey="dashboard">
                            <FiHome />
                            Dashboard
                        </Nav.Link>

                        <Nav.Link as={NavLink} to="/collection" eventKey="collection">
                            <FiGrid />
                            My Library
                        </Nav.Link>

                        <Nav.Link as={NavLink} to="/register-game" eventKey="register">
                            <FiPlusCircle />
                            Add Game
                        </Nav.Link>

                        <Nav.Link as={NavLink} to="/gaming-insights" eventKey="insights">
                            <FiBarChart2 />
                            Statistics
                        </Nav.Link>

                        <Nav.Link as={NavLink} to="/next-game" eventKey="recommendations">
                            <FiCompass />
                            What to Play
                        </Nav.Link>
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default VaultNavigation;
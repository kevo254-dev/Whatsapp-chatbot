import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Building2 } from 'lucide-react';

const Navbar = () => {
    const location = useLocation();

    const isActive = (path) => location.pathname === path ? 'active' : '';

    return (
        <nav className="navbar">
            <div className="navbar-container glass-panel">
                <Link to="/" className="navbar-brand">
                    <Building2 size={20} color="var(--primary)" />
                    <span>Li Rui</span>
                </Link>

                <div className="navbar-divider"></div>

                <div className="navbar-links">
                    <Link to="/" className={`nav-link ${isActive('/')}`}>Home</Link>
                    <Link to="/portfolio" className={`nav-link ${isActive('/portfolio')}`}>Portfolio</Link>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

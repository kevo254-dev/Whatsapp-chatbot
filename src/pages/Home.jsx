import React from 'react';
import Hero from '../components/Hero';

const Home = ({ onOpenChat }) => {
    return (
        <div>
            <Hero onOpenChat={onOpenChat} />
            {/* You can add more sections here like Services, Testimonials, etc. by yourself */}
        </div>
    );
};

export default Home;

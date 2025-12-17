import React from 'react';
import { motion } from 'framer-motion';
import { Building2, ArrowRight } from 'lucide-react';

const Hero = ({ onOpenChat }) => {
    return (
        <div className="hero-section">
            {/* Background Elements */}
            <div className="hero-bg"></div>
            <div className="hero-blob blob-1"></div>
            <div className="hero-blob blob-2"></div>

            <div className="hero-content">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                >
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <div className="icon-wrapper">
                            <Building2 size={48} color="var(--primary)" />
                        </div>
                    </div>

                    <h1 className="hero-title">
                        Li Rui Systems Limited
                    </h1>

                    <p className="hero-subtitle">
                        Pioneering design and construction excellence in Nairobi, Kenya.
                        We build the future, today.
                    </p>

                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <button
                            onClick={onOpenChat}
                            className="btn-primary"
                        >
                            Start Project Inquiry
                            <ArrowRight size={20} />
                        </button>
                        <button className="btn-secondary">
                            View Portfolio
                        </button>
                    </div>
                </motion.div>
            </div>

        </div>
    );
};

export default Hero;

import React from 'react';
import { motion } from 'framer-motion';

const projects = [
    {
        id: 1,
        title: "Nairobi Skyline Heights",
        category: "Residential",
        description: "A 20-story luxury residential complex in Kilimani.",
        image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80"
    },
    {
        id: 2,
        title: "Westlands Office Park",
        category: "Commercial",
        description: "Modern Grade A office space with sustainable features.",
        image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80"
    },
    {
        id: 3,
        title: "Karen Country Villa",
        category: "Residential",
        description: "Exquisite 5-bedroom villa with classic architecture.",
        image: "https://images.unsplash.com/photo-1600596542815-6ad4c728fdbe?w=800&q=80"
    },
    {
        id: 4,
        title: "Mombasa Resort & Spa",
        category: "Hospitality",
        description: "Beachfront resort with 200 rooms and conference facilities.",
        image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80"
    },
    {
        id: 5,
        title: "Thika Industrial Hub",
        category: "Industrial",
        description: "Large-scale warehousing and manufacturing facility.",
        image: "https://images.unsplash.com/photo-1553456558-aff63285bdd1?w=800&q=80"
    },
    {
        id: 6,
        title: "Ruiru Shopping Mall",
        category: "Commercial",
        description: "Community shopping center with 50+ retail outlets.",
        image: "https://images.unsplash.com/photo-1519567241046-7f570eee3d9f?w=800&q=80"
    }
];

const Portfolio = () => {
    return (
        <div className="page-container">
            <div className="container">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="section-header"
                >
                    <h2 className="section-title">Our Projects</h2>
                    <p className="section-subtitle">
                        Explore our diverse portfolio of residential, commercial, and industrial projects across Kenya.
                    </p>
                </motion.div>

                <div className="portfolio-grid">
                    {projects.map((project, index) => (
                        <motion.div
                            key={project.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="project-card"
                        >
                            <div className="project-image-wrapper">
                                <img src={project.image} alt={project.title} className="project-image" />
                                <div className="project-overlay">
                                    <span className="project-category">{project.category}</span>
                                </div>
                            </div>
                            <div className="project-info">
                                <h3 className="project-title">{project.title}</h3>
                                <p className="project-desc">{project.description}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Portfolio;

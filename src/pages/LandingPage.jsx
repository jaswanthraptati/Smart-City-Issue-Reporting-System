import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, MapPin, Users, BarChart3, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function LandingPage() {
    const { lang, setLang, t } = useLanguage();
    
    // Safely load nested objects from t() mapped translations
    const landingT = {
        stats: t('landing', 'stats') || {},
        features: t('landing', 'features') || {},
        cta: t('landing', 'cta') || {}
    };

    const stats = [
        { value: '1000+', label: landingT.stats.issuesResolved || 'Issues Resolved' },
        { value: '500+', label: landingT.stats.activeCitizens || 'Active Citizens' },
        { value: '50+', label: landingT.stats.cityWorkers || 'City Workers' },
        { value: '95%', label: landingT.stats.satisfactionRate || 'Satisfaction Rate' },
    ];

    const features = [
        {
            icon: FileText,
            title: landingT.features.easyReporting || 'Easy Reporting',
            description: landingT.features.easyReportingDesc || 'Submit civic issues in minutes with a simple form. Add photos and location details for faster resolution.',
        },
        {
            icon: MapPin,
            title: landingT.features.locationTracking || 'Location Tracking',
            description: landingT.features.locationTrackingDesc || 'Track complaint status in real-time. Know exactly where and when issues are being addressed.',
        },
        {
            icon: Users,
            title: landingT.features.workerManagement || 'Worker Management',
            description: landingT.features.workerManagementDesc || 'Efficient assignment and coordination of city workers. Streamlined workflow for faster response.',
        },
        {
            icon: BarChart3,
            title: landingT.features.analyticsDashboard || 'Analytics Dashboard',
            description: landingT.features.analyticsDashboardDesc || 'Comprehensive insights into complaint patterns, resolution rates, and city-wide performance.',
        },
    ];

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-color)' }}>
            {/* Navigation */}
            <nav style={{
                position: 'sticky',
                top: 0,
                zIndex: 50,
                background: 'white',
                borderBottom: '1px solid var(--border-color)',
                padding: '1rem 2rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: 'var(--shadow-sm)',
            }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', color: 'var(--primary-dark)', fontWeight: 700, fontSize: '1.25rem' }}>
                    <ShieldCheck size={28} color="var(--primary)" />
                    CivicConnect
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <select 
                        value={lang} 
                        onChange={(e) => setLang(e.target.value)}
                        style={{
                            padding: '0.5rem 2rem 0.5rem 0.5rem',
                            borderRadius: '4px',
                            border: '1px solid var(--border-color)',
                            background: 'white',
                            color: 'var(--text-color)',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            fontWeight: 500
                        }}
                    >
                        <option value="en">English</option>
                        <option value="ta">தமிழ் (Tamil)</option>
                        <option value="te">తెలుగు (Telugu)</option>
                    </select>
                    <Link to="/login" className="btn btn-outline" style={{ textDecoration: 'none' }}>
                        {t('landing', 'login')}
                    </Link>
                    <Link to="/signup" className="btn btn-primary" style={{ textDecoration: 'none' }}>
                        {t('landing', 'getStarted')}
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section style={{
                padding: '4rem 2rem',
                maxWidth: '1200px',
                margin: '0 auto',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '3rem',
                alignItems: 'center',
            }}
            className="landing-section"
            >
                <div>
                    <h1 style={{
                        fontSize: '2.5rem',
                        fontWeight: 700,
                        color: 'var(--secondary)',
                        lineHeight: 1.2,
                        marginBottom: '1.25rem',
                    }}>
                        {t('landing', 'title')}
                    </h1>
                    <p style={{
                        fontSize: '1.125rem',
                        color: 'var(--text-muted)',
                        lineHeight: 1.7,
                        marginBottom: '2rem',
                    }}>
                        {t('landing', 'subtitle')}
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <Link to="/signup" className="btn btn-primary" style={{ textDecoration: 'none', padding: '0.75rem 1.5rem' }}>
                            {t('landing', 'getStarted')}
                        </Link>
                        <a href="#features" className="btn btn-outline" style={{ textDecoration: 'none', padding: '0.75rem 1.5rem' }}>
                            {t('landing', 'learnMore')}
                        </a>
                    </div>
                </div>
                <div style={{
                    borderRadius: 'var(--border-radius-lg)',
                    overflow: 'hidden',
                    boxShadow: 'var(--shadow-lg)',
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                }}
                className="landing-image-wrap"
                >
                    <img
                        src="https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&q=80"
                        alt="Modern city infrastructure"
                        style={{
                            width: '100%',
                            height: '400px',
                            objectFit: 'cover',
                            display: 'block',
                        }}
                    />
                </div>
            </section>

            {/* Statistics Section */}
            <section style={{
                padding: '3rem 2rem',
                background: 'white',
                borderTop: '1px solid var(--border-color)',
                borderBottom: '1px solid var(--border-color)',
            }}>
                <div className="landing-stats-grid" style={{
                    maxWidth: '1200px',
                    margin: '0 auto',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '2rem',
                }}>
                    {stats.map((stat, i) => (
                        <div
                            key={i}
                            style={{
                                textAlign: 'center',
                                padding: '1.5rem',
                                transition: 'transform 0.2s ease',
                            }}
                            className="landing-stat-card"
                        >
                            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>
                                {stat.value}
                            </div>
                            <div style={{ fontSize: '0.9375rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                                {stat.label}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features Section */}
            <section id="features" style={{ padding: '4rem 2rem' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <h2 style={{
                        textAlign: 'center',
                        fontSize: '2rem',
                        marginBottom: '0.5rem',
                        color: 'var(--secondary)',
                    }}>
                        {landingT.features.title || 'Why CivicConnect?'}
                    </h2>
                    <p style={{
                        textAlign: 'center',
                        color: 'var(--text-muted)',
                        marginBottom: '3rem',
                        fontSize: '1rem',
                    }}>
                        {landingT.features.subtitle || 'Everything you need to report and resolve civic issues'}
                    </p>
                    <div className="landing-features-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: '1.5rem',
                    }}>
                        {features.map((feature, i) => (
                            <div
                                key={i}
                                className="card landing-feature-card"
                                style={{
                                    padding: '1.75rem',
                                    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                                }}
                            >
                                <div style={{
                                    width: '48px',
                                    height: '48px',
                                    borderRadius: 'var(--border-radius-sm)',
                                    background: 'var(--primary-light)',
                                    color: 'var(--primary)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '1rem',
                                }}>
                                    <feature.icon size={24} />
                                </div>
                                <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem', color: 'var(--secondary)' }}>
                                    {feature.title}
                                </h3>
                                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section style={{
                padding: '4rem 2rem',
                background: 'var(--primary-light)',
                borderTop: '1px solid rgba(16, 185, 129, 0.2)',
            }}>
                <div style={{
                    maxWidth: '700px',
                    margin: '0 auto',
                    textAlign: 'center',
                }}>
                    <h2 style={{
                        fontSize: '2rem',
                        fontWeight: 700,
                        color: 'var(--secondary)',
                        marginBottom: '0.75rem',
                    }}>
                        {landingT.cta.title || 'Ready to Make a Difference?'}
                    </h2>
                    <p style={{
                        color: 'var(--text-muted)',
                        marginBottom: '1.5rem',
                        fontSize: '1rem',
                    }}>
                        {landingT.cta.subtitle || 'Join thousands of citizens helping build better communities.'}
                    </p>
                    <Link
                        to="/signup"
                        className="btn btn-primary"
                        style={{
                            textDecoration: 'none',
                            padding: '0.875rem 2rem',
                            fontSize: '1rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                        }}
                    >
                        {landingT.cta.button || 'Get Started Now'}
                        <ArrowRight size={18} />
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer style={{
                padding: '1.5rem 2rem',
                borderTop: '1px solid var(--border-color)',
                textAlign: 'center',
                color: 'var(--text-muted)',
                fontSize: '0.875rem',
            }}>
                {t('landing', 'footer')}
            </footer>

            <style>{`
                .landing-image-wrap:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
                }
                .landing-stat-card:hover {
                    transform: translateY(-2px);
                }
                .landing-feature-card:hover {
                    transform: translateY(-4px);
                    box-shadow: var(--shadow-lg);
                }
                @media (max-width: 1024px) {
                    .landing-section {
                        grid-template-columns: 1fr !important;
                    }
                    .landing-section > div:last-child {
                        order: -1;
                    }
                    .landing-section h1 {
                        font-size: 2rem !important;
                    }
                    .landing-stats-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                    .landing-features-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                }
                @media (max-width: 768px) {
                    .landing-section {
                        padding: 2rem 1rem !important;
                    }
                    .landing-section h1 {
                        font-size: 1.75rem !important;
                    }
                    .landing-stats-grid {
                        grid-template-columns: 1fr !important;
                    }
                    .landing-features-grid {
                        grid-template-columns: 1fr !important;
                    }
                }
            `}</style>
        </div>
    );
}

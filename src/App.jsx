import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Terminal, TrendingUp, Code, Cpu, BookOpen, Activity, ArrowRight, Layers, Database, Brain, Lock, CheckCircle, Shield, CreditCard, X, Globe, AlertTriangle, Flame, Zap, Wind, PlayCircle, Briefcase, MessageSquare, Send, Bot, BarChart3, TrendingDown, Hash } from 'lucide-react';

// --- Hooks ---

const useArcGIS = () => {
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        if (window.require) {
            setLoaded(true);
            return;
        }

        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://js.arcgis.com/4.28/esri/themes/dark/main.css';
        document.head.appendChild(link);

        const script = document.createElement('script');
        script.src = 'https://js.arcgis.com/4.28/';
        script.async = true;
        script.onload = () => setLoaded(true);
        document.body.appendChild(script);

        return () => {
            // Cleanup if needed
        };
    }, []);

    return loaded;
};

const useMarketSimulator = (initialPrice = 4800, volatilityMultiplier = 1.0) => {
    const [data, setData] = useState([]);
    const [currentPrice, setCurrentPrice] = useState(initialPrice);
    const [startPrice, setStartPrice] = useState(initialPrice);
    const [marketEvent, setMarketEvent] = useState(null);

    const volatility = useRef(0.002 * volatilityMultiplier);
    const drift = useRef(0.0001);

    useEffect(() => {
        const initialData = [];
        let price = initialPrice;
        const now = new Date();

        // Simulate 10-minute candles for the last 24 hours (approx 144 points)
        for (let i = 144; i > 0; i--) {
            const time = new Date(now.getTime() - i * 10 * 60 * 1000);
            const change = price * (drift.current + volatility.current * (Math.random() - 0.5) * 2);
            price += change;
            initialData.push({
                time: time.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
                price: parseFloat(price.toFixed(2)),
                volume: Math.floor(Math.random() * 50000) + 10000
            });
        }
        setData(initialData);
        setCurrentPrice(price);
        setStartPrice(initialData[0].price);
    }, [initialPrice]);

    useEffect(() => {
        // Update every 2 seconds to simulate a "slow" candle update or live tick within the candle
        const interval = setInterval(() => {
            setData(prevData => {
                const lastPrice = prevData[prevData.length - 1].price;
                const shock = volatility.current * (Math.random() - 0.5) * 2;
                const change = lastPrice * (drift.current + shock);
                const newPrice = lastPrice + change;

                const now = new Date();
                const newPoint = {
                    time: now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
                    price: parseFloat(newPrice.toFixed(2)),
                    volume: Math.floor(Math.random() * 50000) + 10000
                };

                const newData = [...prevData.slice(1), newPoint];
                setCurrentPrice(newPrice);
                return newData;
            });
        }, 2000);

        return () => clearInterval(interval);
    }, []);

    const percentChange = ((currentPrice - startPrice) / startPrice) * 100;

    return { data, currentPrice, percentChange, marketEvent };
};

const useMembership = () => {
    const [isPremium, setIsPremium] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem('quant_vantage_premium');
        if (stored === 'true') {
            setIsPremium(true);
        }
    }, []);

    const unlockPremium = () => {
        localStorage.setItem('quant_vantage_premium', 'true');
        setIsPremium(true);
    };

    return { isPremium, unlockPremium };
};

// --- Components ---

const ParticleBackground = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationFrameId;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        const particles = [];
        const particleCount = 100;

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 0.5;
                this.speedY = Math.random() * 1 + 0.2; // Flowing UP
                this.color = Math.random() > 0.5 ? '#00f3ff' : '#ff00ff'; // Cyan or Magenta
                this.opacity = Math.random() * 0.5 + 0.1;
            }

            update() {
                this.y -= this.speedY;
                if (this.y < 0) {
                    this.y = canvas.height;
                    this.x = Math.random() * canvas.width;
                }
            }

            draw() {
                ctx.fillStyle = this.color;
                ctx.globalAlpha = this.opacity;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(particle => {
                particle.update();
                particle.draw();
            });
            animationFrameId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-0"
            style={{ opacity: 0.8 }}
        />
    );
};

const Hero = () => (
    <section className="relative pt-32 pb-20 px-6 max-w-7xl mx-auto text-center z-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neon-cyan/10 border border-neon-cyan/20 text-neon-cyan mb-8 animate-pulse-slow">
            <Activity size={16} />
            <span className="font-mono text-sm tracking-wider">LIVE MARKET DATA</span>
        </div>
        <h1 className="text-6xl md:text-8xl font-bold tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-b from-white to-white/50">
            Quant <span className="text-neon-cyan text-glow">101</span>
        </h1>
        <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto mb-10 font-light">
            Bridge the gap between <span className="text-white font-semibold">Stochastic Calculus</span>, <span className="text-white font-semibold">Python</span>, and <span className="text-white font-semibold">Financial Theory</span>.
        </p>
        <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-neon-cyan text-black font-bold rounded-sm hover:bg-cyan-400 transition-all hover:shadow-[0_0_20px_rgba(0,243,255,0.5)] uppercase tracking-widest">
                Get Started
            </button>
            <button className="px-8 py-4 bg-transparent border border-white/20 text-white font-mono rounded-sm hover:bg-white/5 transition-all uppercase tracking-widest">
                View Documentation
            </button>
        </div>
    </section>
);

const MarketTerminal = ({ marketData, currentPrice, percentChange, marketEvent }) => {
    const isPositive = percentChange >= 0;

    return (
        <section className="px-6 max-w-7xl mx-auto mb-12 relative z-10">
            <div className="glass-card rounded-xl p-6 md:p-8 relative overflow-hidden">
                {/* Event Overlay */}
                {marketEvent && (
                    <div className="absolute inset-0 z-20 bg-red-500/10 backdrop-blur-sm flex items-center justify-center animate-pulse">
                        <div className="bg-black/80 border border-red-500 p-6 rounded-xl text-center">
                            <AlertTriangle className="text-red-500 w-12 h-12 mx-auto mb-4" />
                            <h3 className="text-2xl font-bold text-white mb-2">MARKET SHOCK DETECTED</h3>
                            <p className="text-red-400 font-mono">{marketEvent.message}</p>
                        </div>
                    </div>
                )}

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h2 className="text-2xl font-bold flex items-center gap-3">
                            <Activity className="text-neon-magenta" />
                            S&P 500 <span className="text-xs font-mono text-gray-500 bg-white/5 px-2 py-1 rounded">SIMULATION</span>
                        </h2>
                        <p className="text-gray-400 text-sm font-mono mt-1">LIVE DATA FEED // 10m CANDLES</p>
                    </div>
                    <div className="text-right">
                        <div className={`text-4xl font-mono font-bold ${isPositive ? 'text-neon-cyan text-glow' : 'text-red-500'}`}>
                            {currentPrice.toFixed(2)}
                        </div>
                        <div className={`text-sm font-mono ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                            {isPositive ? '+' : ''}{percentChange.toFixed(2)}%
                        </div>
                    </div>
                </div>

                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={marketData}>
                            <defs>
                                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00f3ff" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#00f3ff" stopOpacity={0} />
                                </linearGradient>
                                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                                    <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                                    <feMerge>
                                        <feMergeNode in="coloredBlur" />
                                        <feMergeNode in="SourceGraphic" />
                                    </feMerge>
                                </filter>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                            <XAxis
                                dataKey="time"
                                stroke="#666"
                                tick={{ fill: '#666', fontSize: 12, fontFamily: 'monospace' }}
                                tickLine={false}
                                axisLine={false}
                                interval={12} // Show fewer ticks for cleaner look
                            />
                            <YAxis
                                domain={['auto', 'auto']}
                                stroke="#666"
                                tick={{ fill: '#666', fontSize: 12, fontFamily: 'monospace' }}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => value.toFixed(0)}
                            />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#05050A', borderColor: '#333', color: '#fff' }}
                                itemStyle={{ color: '#00f3ff', fontFamily: 'monospace' }}
                                labelStyle={{ color: '#888', marginBottom: '0.5rem' }}
                            />
                            <Area
                                type="monotone"
                                dataKey="price"
                                stroke="#00f3ff"
                                strokeWidth={2}
                                fillOpacity={1}
                                fill="url(#colorPrice)"
                                filter="url(#glow)"
                                isAnimationActive={false}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10">
                    <Stat label="VOLUME" value={(marketData[marketData.length - 1]?.volume || 0).toLocaleString()} />
                    <Stat label="VOLATILITY" value="14.2 VIX" />
                    <Stat label="SENTIMENT" value="NEUTRAL" color="text-yellow-400" />
                    <Stat label="LATENCY" value="24ms" />
                </div>
            </div>
        </section>
    );
};

const StockCard = ({ symbol, name, initialPrice, volatilityMultiplier, color }) => {
    const { data, currentPrice, percentChange } = useMarketSimulator(initialPrice, volatilityMultiplier);
    const isPositive = percentChange >= 0;

    return (
        <div className="glass-card p-4 rounded-xl border border-white/5 hover:border-neon-cyan/30 transition-all">
            <div className="flex justify-between items-start mb-2">
                <div>
                    <h3 className="font-bold text-white text-lg">{symbol}</h3>
                    <p className="text-xs text-gray-500 font-mono">{name}</p>
                </div>
                <div className="text-right">
                    <div className="font-mono font-bold text-white">{currentPrice.toFixed(2)}</div>
                    <div className={`text-xs font-mono ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                        {isPositive ? '+' : ''}{percentChange.toFixed(2)}%
                    </div>
                </div>
            </div>
            <div className="h-[60px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id={`color${symbol}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                                <stop offset="95%" stopColor={color} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <Area
                            type="monotone"
                            dataKey="price"
                            stroke={color}
                            strokeWidth={2}
                            fillOpacity={1}
                            fill={`url(#color${symbol})`}
                            isAnimationActive={false}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

const StockGrid = () => (
    <section className="px-6 max-w-7xl mx-auto mb-20 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <StockCard symbol="NVDA" name="NVIDIA Corp" initialPrice={135.00} volatilityMultiplier={2.5} color="#76b900" />
            <StockCard symbol="TSLA" name="Tesla Inc" initialPrice={350.00} volatilityMultiplier={2.8} color="#cc0000" />
            <StockCard symbol="AMD" name="Adv Micro Devices" initialPrice={140.00} volatilityMultiplier={2.0} color="#EF4444" />
            <StockCard symbol="AAPL" name="Apple Inc" initialPrice={230.00} volatilityMultiplier={1.2} color="#A3AAAE" />
            <StockCard symbol="PLTR" name="Palantir Tech" initialPrice={60.00} volatilityMultiplier={3.0} color="#3B82F6" />
        </div>
    </section>
);

const SectionDivider = () => (
    <div className="max-w-7xl mx-auto px-6 mb-20 relative z-10">
        <div className="flex items-center gap-4">
            <div className="h-px bg-gradient-to-r from-transparent via-neon-cyan/50 to-transparent flex-1"></div>
            <div className="flex items-center gap-2 text-neon-cyan/70 font-mono text-xs tracking-widest uppercase">
                <Hash size={12} />
                System Arsenal // Access Required
                <Hash size={12} />
            </div>
            <div className="h-px bg-gradient-to-r from-transparent via-neon-cyan/50 to-transparent flex-1"></div>
        </div>
    </div>
);

const Stat = ({ label, value, color = "text-white" }) => (
    <div>
        <div className="text-xs text-gray-500 font-mono mb-1">{label}</div>
        <div className={`text-lg font-mono font-bold ${color}`}>{value}</div>
    </div>
);

const ResourceCard = ({ title, category, icon: Icon }) => (
    <div className="glass-card p-6 rounded-xl hover:scale-105 transition-transform duration-300 group cursor-pointer border-white/5 hover:border-neon-cyan/30">
        <div className="flex items-center justify-between mb-4">
            <Icon className="text-gray-400 group-hover:text-neon-cyan transition-colors" size={24} />
            <ArrowRight className="text-gray-600 group-hover:text-neon-cyan opacity-0 group-hover:opacity-100 transition-all" size={16} />
        </div>
        <h3 className="text-lg font-bold mb-1 group-hover:text-neon-cyan transition-colors">{title}</h3>
        <p className="text-xs font-mono text-gray-500 uppercase tracking-wider">{category}</p>
    </div>
);

const ResourceGrid = () => (
    <section id="resources-anchor" className="px-6 max-w-7xl mx-auto mb-32 relative z-10">
        <h2 className="text-3xl font-bold mb-12 text-center">Essential Arsenal</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <ResourceCard title="Pandas & NumPy" category="Data Analysis" icon={Database} />
            <ResourceCard title="Scikit-Learn" category="Machine Learning" icon={Brain} />
            <ResourceCard title="QuantLib" category="Quantitative Finance" icon={Layers} />
            <ResourceCard title="PyTorch" category="Deep Learning" icon={Cpu} />
            <ResourceCard title="Options, Futures..." category="Hull (The Bible)" icon={BookOpen} />
            <ResourceCard title="Advances in ML" category="Lopez de Prado" icon={BookOpen} />
            <ResourceCard title="Interactive Brokers" category="API Access" icon={Terminal} />
            <ResourceCard title="Alpaca Markets" category="Paper Trading" icon={Activity} />
        </div>
    </section>
);

const GlobalRiskMap = () => {
    const mapDiv = useRef(null);
    const isLoaded = useArcGIS();

    useEffect(() => {
        if (!isLoaded || !mapDiv.current) return;

        let view;

        window.require([
            "esri/Map",
            "esri/views/SceneView",
            "esri/layers/FeatureLayer",
            "esri/layers/GraphicsLayer",
            "esri/Graphic"
        ], (Map, SceneView, FeatureLayer, GraphicsLayer, Graphic) => {

            const map = new Map({
                basemap: "dark-gray-vector",
                ground: "world-elevation"
            });

            view = new SceneView({
                container: mapDiv.current,
                map: map,
                camera: {
                    position: {
                        x: -160, // Pacific view to show both Asia and Americas
                        y: 20,
                        z: 30000000
                    },
                    tilt: 0
                },
                environment: {
                    background: {
                        type: "color",
                        color: [5, 5, 10, 1]
                    },
                    starsEnabled: true,
                    atmosphereEnabled: true
                },
                ui: {
                    components: [] // Hide default UI
                }
            });

            // Real-time Data Layers
            const hurricaneLayer = new FeatureLayer({
                portalItem: { id: "b834a2e88a33486bb78e47f758414216" }, // Active Hurricanes
                outFields: ["*"]
            });

            const earthquakeLayer = new FeatureLayer({
                portalItem: { id: "9e2f2b544c9549afae635dd77e0b7789" }, // Recent Earthquakes
                outFields: ["*"]
            });

            const wildfireLayer = new FeatureLayer({
                portalItem: { id: "2b24814337f848098ea9825b4931a7b3" }, // USA Wildfires
                outFields: ["*"]
            });

            map.addMany([hurricaneLayer, earthquakeLayer, wildfireLayer]);

            // Mock Disaster Graphics Layer
            const graphicsLayer = new GraphicsLayer();
            map.add(graphicsLayer);

            // Mock Typhoon in Asia (near Philippines)
            const typhoonGraphic = new Graphic({
                geometry: {
                    type: "point",
                    longitude: 130,
                    latitude: 15
                },
                symbol: {
                    type: "point-3d",
                    symbolLayers: [{
                        type: "object",
                        resource: { primitive: "sphere" },
                        material: { color: [0, 243, 255, 0.8] }, // Neon Cyan
                        width: 500000,
                        height: 500000,
                        depth: 500000
                    }]
                },
                attributes: {
                    title: "Super Typhoon Simulation",
                    type: "Typhoon"
                }
            });

            // Mock Hurricane in Gulf of Mexico
            const hurricaneGraphic = new Graphic({
                geometry: {
                    type: "point",
                    longitude: -90,
                    latitude: 25
                },
                symbol: {
                    type: "point-3d",
                    symbolLayers: [{
                        type: "object",
                        resource: { primitive: "sphere" },
                        material: { color: [0, 243, 255, 0.8] }, // Neon Cyan
                        width: 400000,
                        height: 400000,
                        depth: 400000
                    }]
                },
                attributes: {
                    title: "Gulf Hurricane Simulation",
                    type: "Hurricane"
                }
            });

            // Mock Wildfire in California
            const wildfireGraphic = new Graphic({
                geometry: {
                    type: "point",
                    longitude: -120,
                    latitude: 38
                },
                symbol: {
                    type: "point-3d",
                    symbolLayers: [{
                        type: "object",
                        resource: { primitive: "cone" },
                        material: { color: [255, 100, 0, 0.9] }, // Orange
                        width: 200000,
                        height: 400000,
                        depth: 200000
                    }]
                },
                attributes: {
                    title: "California Wildfire Simulation",
                    type: "Wildfire"
                }
            });

            // Mock Earthquake in Japan
            const earthquakeGraphic = new Graphic({
                geometry: {
                    type: "point",
                    longitude: 140,
                    latitude: 36
                },
                symbol: {
                    type: "point-3d",
                    symbolLayers: [{
                        type: "object",
                        resource: { primitive: "cube" },
                        material: { color: [255, 0, 100, 0.9] }, // Magenta
                        width: 300000,
                        height: 300000,
                        depth: 300000
                    }]
                },
                attributes: {
                    title: "Japan Seismic Event Simulation",
                    type: "Earthquake"
                }
            });

            graphicsLayer.addMany([typhoonGraphic, hurricaneGraphic, wildfireGraphic, earthquakeGraphic]);

        });

        return () => {
            if (view) {
                // view.destroy(); 
            }
        };
    }, [isLoaded]);

    return (
        <div className="flex flex-col h-full overflow-y-auto">
            <div className="relative w-full h-[60vh] min-h-[400px] bg-black shrink-0">
                {!isLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black z-50">
                        <div className="text-neon-cyan font-mono animate-pulse">INITIALIZING GEOSPATIAL CORE...</div>
                    </div>
                )}
                <div ref={mapDiv} className="w-full h-full" />

                {/* Legend Overlay */}
                <div className="absolute bottom-8 right-8 p-4 glass-card pointer-events-none">
                    <h3 className="text-xs font-bold text-gray-400 mb-2 uppercase">Live & Simulated Feeds</h3>
                    <div className="space-y-2 text-xs font-mono">
                        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-neon-cyan"></div> Hurricanes/Typhoons</div>
                        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-orange-500"></div> Wildfires</div>
                        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-neon-magenta"></div> Earthquakes</div>
                    </div>
                </div>

                <div className="absolute top-4 left-4 p-4 glass-card pointer-events-none">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Globe className="text-neon-cyan" />
                        Global Risk Command
                    </h2>
                    <p className="text-xs text-gray-400 font-mono mt-1">LIVING ATLAS + SIMULATION LAYER</p>
                </div>
            </div>

            {/* CAT Bond Educational Section */}
            <div className="p-8 max-w-7xl mx-auto w-full space-y-8">
                <div className="glass-card p-8 rounded-xl border border-neon-cyan/20">
                    <div className="flex items-center gap-3 mb-6">
                        <Shield className="text-neon-cyan" size={32} />
                        <h2 className="text-3xl font-bold">Understanding Catastrophe (CAT) Bonds</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div>
                            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                <Activity className="text-neon-magenta" size={20} />
                                The Mechanism
                            </h3>
                            <p className="text-gray-400 mb-6 leading-relaxed">
                                Catastrophe bonds are <strong>Insurance-Linked Securities (ILS)</strong> that transfer specific risks (like hurricanes or earthquakes) from an issuer (usually an insurer) to investors.
                                If a qualifying catastrophe occurs, investors lose some or all of their principal, which is used to cover the insurer's losses.
                                If no event occurs, investors earn a high coupon rate.
                            </p>

                            <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                                <h4 className="font-mono text-sm text-neon-cyan mb-2">KEY CHARACTERISTICS</h4>
                                <ul className="space-y-2 text-sm text-gray-300 font-mono">
                                    <li className="flex justify-between"><span>RISK TYPE:</span> <span className="text-white">Uncorrelated to Stock Market</span></li>
                                    <li className="flex justify-between"><span>YIELD:</span> <span className="text-white">High (Risk Premium)</span></li>
                                    <li className="flex justify-between"><span>MATURITY:</span> <span className="text-white">Typically 3-5 Years</span></li>
                                </ul>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                                <Zap className="text-yellow-400" size={20} />
                                Parametric Triggers
                            </h3>
                            <p className="text-gray-400 mb-6 leading-relaxed">
                                Unlike traditional insurance which pays based on actual losses, many CAT bonds use <strong>parametric triggers</strong>.
                                Payouts are determined by physical data metrics, reducing settlement time and disputes.
                            </p>

                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <Wind className="text-neon-cyan shrink-0 mt-1" size={18} />
                                    <div>
                                        <strong className="text-white block text-sm">Wind Speed Trigger</strong>
                                        <span className="text-xs text-gray-500">e.g., Sustained winds > 150mph at a specific latitude/longitude.</span>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <Activity className="text-neon-magenta shrink-0 mt-1" size={18} />
                                    <div>
                                        <strong className="text-white block text-sm">Magnitude Trigger</strong>
                                        <span className="text-xs text-gray-500">e.g., Earthquake Magnitude > 7.0 within 50km of Tokyo.</span>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <Flame className="text-orange-500 shrink-0 mt-1" size={18} />
                                    <div>
                                        <strong className="text-white block text-sm">Burn Area Trigger</strong>
                                        <span className="text-xs text-gray-500">e.g., Wildfire consuming > 100,000 acres in a designated zone.</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* NEW SECTION: Catastrophe Trading & Secondary Markets */}
                <div className="glass-card p-8 rounded-xl border border-white/10">
                    <div className="flex items-center gap-3 mb-6">
                        <BarChart3 className="text-green-400" size={32} />
                        <h2 className="text-3xl font-bold">Catastrophe Trading & Secondary Markets</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="p-6 bg-white/5 rounded-lg border border-white/10 hover:border-neon-cyan/50 transition-colors">
                            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                                <TrendingDown className="text-red-400" size={18} />
                                Live Pricing Dynamics
                            </h3>
                            <p className="text-sm text-gray-400 leading-relaxed">
                                CAT bonds trade in a secondary market. Prices react in real-time to weather forecasts. As a hurricane approaches a populated area, the bond's price drops (yield spikes) reflecting the increased probability of a payout (default).
                            </p>
                        </div>

                        <div className="p-6 bg-white/5 rounded-lg border border-white/10 hover:border-neon-cyan/50 transition-colors">
                            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                                <Briefcase className="text-blue-400" size={18} />
                                Distressed Trading
                            </h3>
                            <p className="text-sm text-gray-400 leading-relaxed">
                                Specialized funds may buy "distressed" CAT bonds at 20-30 cents on the dollar if they believe the storm will miss or the damage will fall short of the trigger point, aiming for massive upside.
                            </p>
                        </div>

                        <div className="p-6 bg-white/5 rounded-lg border border-white/10 hover:border-neon-cyan/50 transition-colors">
                            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                                <Activity className="text-yellow-400" size={18} />
                                Loss Creep
                            </h3>
                            <p className="text-sm text-gray-400 leading-relaxed">
                                After an event, the final loss amount isn't known immediately. "Loss creep" occurs when damage estimates rise over months. Traders speculate on this final number, causing post-event volatility.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const QuantBot = () => {
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Greetings. I am QuantBot v3.0. Ask me about Stochastic Calculus, Python, or Financial Models.' }
    ]);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');

        // Mock AI Logic
        setTimeout(() => {
            let responseText = "I'm processing that query. Could you be more specific?";
            const lowerInput = userMsg.text.toLowerCase();

            if (lowerInput.includes('stochastic') || lowerInput.includes('calculus')) {
                responseText = "Stochastic Calculus is the branch of mathematics that operates on stochastic processes. Key concept: Ito's Lemma, which allows us to find the differential of a function of a stochastic process. It's the engine behind Black-Scholes.";
            } else if (lowerInput.includes('python') || lowerInput.includes('code')) {
                responseText = "Python is the de facto language of Quant Finance. Libraries like NumPy (vectorized math) and Pandas (time-series) are essential. Would you like a code snippet for a Moving Average Crossover?";
            } else if (lowerInput.includes('black-scholes') || lowerInput.includes('option')) {
                responseText = "The Black-Scholes model gives a theoretical estimate of the price of European-style options. It assumes the underlying asset follows a geometric Brownian motion with constant drift and volatility.";
            } else if (lowerInput.includes('job') || lowerInput.includes('interview')) {
                responseText = "Quant interviews focus on: 1. Probability/Statistics puzzles, 2. Linear Algebra, 3. Coding (Python/C++), and 4. Finance theory. Focus on expected value problems.";
            }

            setMessages(prev => [...prev, { role: 'bot', text: responseText }]);
        }, 1000);
    };

    return (
        <div className="glass-card flex flex-col h-[500px] rounded-xl overflow-hidden border border-neon-cyan/30">
            <div className="p-4 border-b border-white/10 bg-white/5 flex items-center gap-2">
                <Bot className="text-neon-cyan" />
                <span className="font-bold">QuantBot AI</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.role === 'user' ? 'bg-neon-cyan/20 text-white' : 'bg-white/10 text-gray-300'}`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSend} className="p-4 border-t border-white/10 flex gap-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask a question..."
                    className="flex-1 bg-black/50 border border-white/10 rounded px-3 py-2 text-sm focus:border-neon-cyan focus:outline-none text-white"
                />
                <button type="submit" className="p-2 bg-neon-cyan text-black rounded hover:bg-cyan-400 transition-colors">
                    <Send size={16} />
                </button>
            </form>
        </div>
    );
};

const VideoModal = ({ videoId, title, isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-black border border-white/10 rounded-xl overflow-hidden shadow-2xl animate-fade-in-up">
                <div className="p-4 flex justify-between items-center border-b border-white/10">
                    <h3 className="font-bold text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-white"><X size={24} /></button>
                </div>
                <div className="aspect-video w-full">
                    <iframe
                        width="100%"
                        height="100%"
                        src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
                        title={title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                </div>
            </div>
        </div>
    );
};

const PaymentModal = ({ isOpen, onClose, onSuccess }) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setIsSuccess(false);
            setIsProcessing(false);
        }
    }, [isOpen]);

    const handlePayment = (e) => {
        e.preventDefault();
        setIsProcessing(true);
        setTimeout(() => {
            setIsProcessing(false);
            setIsSuccess(true);
            setTimeout(() => {
                onSuccess();
                onClose();
            }, 1500);
        }, 2000);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-md bg-[#0a0a0f] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up">
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                    <div className="flex items-center gap-2">
                        <Shield className="text-neon-cyan" size={20} />
                        <span className="font-bold tracking-wide">SECURE CHECKOUT</span>
                    </div>
                    <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>
                <div className="p-8">
                    {isSuccess ? (
                        <div className="text-center py-8">
                            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 text-green-500 animate-bounce">
                                <CheckCircle size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Access Granted</h3>
                            <p className="text-gray-400">Welcome to the inner circle.</p>
                        </div>
                    ) : (
                        <form onSubmit={handlePayment} className="space-y-6">
                            <div>
                                <label className="block text-xs font-mono text-gray-500 mb-2 uppercase">Email Address</label>
                                <input type="email" required className="w-full bg-black/50 border border-white/10 rounded p-3 text-white focus:border-neon-cyan focus:outline-none transition-colors" placeholder="quant@example.com" />
                            </div>
                            <div>
                                <label className="block text-xs font-mono text-gray-500 mb-2 uppercase">Card Information</label>
                                <div className="relative">
                                    <CreditCard className="absolute left-3 top-3 text-gray-500" size={18} />
                                    <input type="text" required className="w-full bg-black/50 border border-white/10 rounded p-3 pl-10 text-white focus:border-neon-cyan focus:outline-none transition-colors" placeholder="4242 4242 4242 4242" />
                                </div>
                            </div>
                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <input type="text" required className="w-full bg-black/50 border border-white/10 rounded p-3 text-white focus:border-neon-cyan focus:outline-none transition-colors" placeholder="MM/YY" />
                                </div>
                                <div className="flex-1">
                                    <input type="text" required className="w-full bg-black/50 border border-white/10 rounded p-3 text-white focus:border-neon-cyan focus:outline-none transition-colors" placeholder="CVC" />
                                </div>
                            </div>
                            <div className="pt-4">
                                <div className="flex justify-between text-sm mb-4 text-gray-400">
                                    <span>Total due today</span>
                                    <span className="text-white font-bold">$299.00</span>
                                </div>
                                <button
                                    type="submit"
                                    disabled={isProcessing}
                                    className="w-full bg-neon-cyan text-black font-bold py-4 rounded hover:bg-cyan-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isProcessing ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                                            PROCESSING...
                                        </>
                                    ) : (
                                        'COMPLETE PURCHASE'
                                    )}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

const RoadmapView = ({ isPremium, onUnlock }) => {
    const [activeVideo, setActiveVideo] = useState(null);

    const videos = [
        { id: 'DuBrreMiZlA', title: 'Math for Quantitative Finance' },
        { id: 'uNTHLG3CPxk', title: 'My Journey to Quant' },
        { id: 'RjNTdLEECN4', title: 'Interview Prep Guide' },
        { id: 'b9RgHa1CnH4', title: 'Python Financial Analysis' }
    ];

    if (!isPremium) {
        return (
            <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6 relative">
                <div className="absolute inset-0 grid-bg opacity-20 pointer-events-none"></div>
                <div className="glass-card max-w-4xl w-full p-12 rounded-2xl border-neon-cyan/30 text-center relative z-10">
                    <Lock className="w-20 h-20 text-neon-cyan mx-auto mb-8 animate-pulse" />
                    <h2 className="text-4xl md:text-5xl font-bold mb-6">RESTRICTED ACCESS</h2>
                    <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
                        The Quant Academy curriculum is reserved for enrolled members. Gain access to institutional-grade learning paths, career resources, and proprietary strategies.
                    </p>
                    <button
                        onClick={onUnlock}
                        className="px-12 py-4 bg-neon-cyan text-black font-bold text-lg rounded hover:bg-cyan-400 transition-all shadow-[0_0_30px_rgba(0,243,255,0.4)]"
                    >
                        ENROLL NOW - $299
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-12">
                <h1 className="text-4xl font-bold flex items-center gap-4">
                    <Brain className="text-neon-magenta" size={40} />
                    QUANT ACADEMY <span className="text-sm bg-neon-cyan/20 text-neon-cyan px-3 py-1 rounded font-mono">UNLOCKED</span>
                </h1>

                {/* Section A: Math Path */}
                <section>
                    <h2 className="text-2xl font-bold mb-6 border-b border-white/10 pb-4">01 // THE MATH PATH</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="glass-card p-6 rounded-xl">
                            <h3 className="text-xl font-bold mb-4 text-neon-cyan">Stochastic Calculus</h3>
                            <p className="text-gray-400 text-sm mb-4">
                                Brownian motion, Ito's Lemma, and the derivation of Black-Scholes. Understanding the continuous-time mathematics that underpins derivatives pricing.
                            </p>
                            <button className="text-xs font-mono border border-white/20 px-3 py-1 rounded hover:bg-white/10">START MODULE</button>
                        </div>
                        <div className="glass-card p-6 rounded-xl">
                            <h3 className="text-xl font-bold mb-4 text-neon-cyan">Linear Algebra for ML</h3>
                            <p className="text-gray-400 text-sm mb-4">
                                Eigenvalues, eigenvectors, and matrix decompositions (SVD/PCA). Essential for portfolio optimization and modern machine learning factors.
                            </p>
                            <button className="text-xs font-mono border border-white/20 px-3 py-1 rounded hover:bg-white/10">START MODULE</button>
                        </div>
                    </div>
                </section>

                {/* Section B: Multimedia */}
                <section>
                    <h2 className="text-2xl font-bold mb-6 border-b border-white/10 pb-4">02 // REQUIRED WATCHING</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {videos.map((video) => (
                            <div
                                key={video.id}
                                className="glass-card rounded-xl overflow-hidden group cursor-pointer hover:border-neon-cyan/50 transition-all"
                                onClick={() => setActiveVideo(video)}
                            >
                                <div className="relative aspect-video">
                                    <img
                                        src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                                        alt={video.title}
                                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-12 h-12 bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm group-hover:bg-neon-cyan group-hover:text-black transition-all">
                                            <PlayCircle size={24} />
                                        </div>
                                    </div>
                                </div>
                                <div className="p-4">
                                    <h3 className="font-bold text-sm truncate">{video.title}</h3>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* Sidebar: QuantBot */}
            <div className="lg:col-span-1">
                <div className="sticky top-24">
                    <QuantBot />
                </div>
            </div>

            <VideoModal
                isOpen={!!activeVideo}
                onClose={() => setActiveVideo(null)}
                videoId={activeVideo?.id}
                title={activeVideo?.title}
            />
        </div>
    );
};

const App = () => {
    const [activeView, setActiveView] = useState('DASHBOARD'); // 'DASHBOARD', 'RISK_CENTER', 'ROADMAP'
    const { isPremium, unlockPremium } = useMembership();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { data, currentPrice, percentChange, marketEvent } = useMarketSimulator();

    const handleNavClick = (view) => {
        setActiveView(view);
        window.scrollTo(0, 0);
    };

    const handleResourcesClick = () => {
        if (activeView !== 'DASHBOARD') {
            setActiveView('DASHBOARD');
            setTimeout(() => {
                document.getElementById('resources-anchor')?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
        } else {
            document.getElementById('resources-anchor')?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <div className="min-h-screen bg-void-black text-white selection:bg-neon-cyan selection:text-black font-sans relative overflow-hidden flex flex-col">
            {/* Background Effects */}
            <div className="fixed inset-0 grid-bg opacity-20 pointer-events-none z-0"></div>
            <div className="fixed inset-0 bg-gradient-to-b from-transparent via-transparent to-void-black pointer-events-none z-0"></div>

            {/* CRT Overlay */}
            <div className="fixed inset-0 pointer-events-none z-50 crt-overlay"></div>
            <div className="scanline"></div>

            {/* Navigation */}
            <nav className="sticky top-0 w-full z-40 border-b border-white/5 bg-void-black/80 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div
                        className="font-mono font-bold text-xl tracking-tighter flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => handleNavClick('DASHBOARD')}
                    >
                        <div className="w-3 h-3 bg-neon-cyan rounded-full animate-pulse"></div>
                        QUANT<span className="text-gray-500">VANTAGE</span>
                    </div>
                    <div className="hidden md:flex gap-8 text-sm font-mono text-gray-400">
                        <button
                            onClick={() => handleNavClick('DASHBOARD')}
                            className={`hover:text-white transition-colors ${activeView === 'DASHBOARD' ? 'text-white font-bold' : ''}`}
                        >
                            TERMINAL
                        </button>
                        <button
                            onClick={() => handleNavClick('RISK_CENTER')}
                            className={`hover:text-white transition-colors ${activeView === 'RISK_CENTER' ? 'text-white font-bold' : ''}`}
                        >
                            GLOBAL RISK
                        </button>
                        <button
                            onClick={() => handleNavClick('ROADMAP')}
                            className={`hover:text-white transition-colors ${activeView === 'ROADMAP' ? 'text-white font-bold' : ''}`}
                        >
                            ROADMAP
                        </button>
                        <button
                            onClick={handleResourcesClick}
                            className="hover:text-white transition-colors"
                        >
                            RESOURCES
                        </button>
                    </div>
                    <button
                        onClick={() => !isPremium && setIsModalOpen(true)}
                        className={`px-4 py-2 text-xs font-mono border rounded transition-all ${isPremium
                                ? 'border-neon-cyan text-neon-cyan bg-neon-cyan/10 cursor-default'
                                : 'border-white/20 hover:bg-white/10'
                            }`}
                    >
                        {isPremium ? 'MEMBER ACCESS' : 'LOGIN'}
                    </button>
                </div>
            </nav>

            <main className="flex-1 relative z-10">
                {activeView === 'DASHBOARD' && (
                    <div className="animate-fade-in relative">
                        {/* Dashboard-specific Background */}
                        <ParticleBackground />
                        <div className="absolute inset-0 grid-bg opacity-65 pointer-events-none"></div>

                        <Hero />
                        <MarketTerminal
                            marketData={data}
                            currentPrice={currentPrice}
                            percentChange={percentChange}
                            marketEvent={marketEvent}
                        />
                        <StockGrid />
                        <SectionDivider />
                        <ResourceGrid />
                    </div>
                )}

                {activeView === 'RISK_CENTER' && (
                    <div className="h-[calc(100vh-64px)] w-full animate-fade-in relative">
                        <GlobalRiskMap />
                    </div>
                )}

                {activeView === 'ROADMAP' && (
                    <div className="animate-fade-in">
                        <RoadmapView isPremium={isPremium} onUnlock={() => setIsModalOpen(true)} />
                    </div>
                )}
            </main>

            {activeView !== 'RISK_CENTER' && (
                <footer className="border-t border-white/10 py-12 bg-black relative z-10">
                    <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="text-gray-600 font-mono text-sm">
                            © 2024 QUANTVANTAGE SYSTEMS. ALL RIGHTS RESERVED.
                        </div>
                        <div className="flex gap-6 text-gray-600">
                            <Terminal size={20} className="hover:text-white cursor-pointer transition-colors" />
                            <Activity size={20} className="hover:text-white cursor-pointer transition-colors" />
                            <Code size={20} className="hover:text-white cursor-pointer transition-colors" />
                        </div>
                    </div>
                </footer>
            )}

            <PaymentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={unlockPremium}
            />
        </div>
    );
};

export default App;

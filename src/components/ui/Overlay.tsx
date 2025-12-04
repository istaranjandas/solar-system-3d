import { useStore } from '../../store';

export const Overlay = () => {
    const selectedPlanet = useStore((state) => state.selectedPlanet);
    const setSelectedPlanet = useStore((state) => state.setSelectedPlanet);

    if (!selectedPlanet) {
        return (
            <div style={{
                position: 'absolute',
                top: '20px',
                left: '20px',
                color: 'white',
                pointerEvents: 'none',
                zIndex: 10
            }}>
                <h1>Solar System Explorer</h1>
                <p>Click on a planet to view details.</p>
            </div>
        );
    }

    return (
        <div style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            width: '300px',
            background: 'rgba(0, 0, 0, 0.6)', // More transparent
            backdropFilter: 'blur(20px)', // Stronger blur
            padding: '25px',
            borderRadius: '20px', // Softer corners
            color: 'white',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)', // Glass shadow
            zIndex: 10,
            transition: 'all 0.3s ease'
        }}>
            <button
                onClick={() => setSelectedPlanet(null)}
                style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: 'transparent',
                    border: 'none',
                    color: 'white',
                    fontSize: '20px',
                    cursor: 'pointer'
                }}
            >
                ×
            </button>
            <h2 style={{ marginTop: 0 }}>{selectedPlanet.name}</h2>
            <p>{selectedPlanet.description}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '20px' }}>
                <div>
                    <div style={{ fontSize: '12px', color: '#aaa' }}>Distance</div>
                    <div>{selectedPlanet.distance} AU</div>
                </div>
                <div>
                    <div style={{ fontSize: '12px', color: '#aaa' }}>Radius</div>
                    <div>{selectedPlanet.radius} x Earth</div>
                </div>
                <div>
                    <div style={{ fontSize: '12px', color: '#aaa' }}>Orbital Speed</div>
                    <div>{selectedPlanet.speed}</div>
                </div>
                <div>
                    <div style={{ fontSize: '12px', color: '#aaa' }}>Rotation</div>
                    <div>{selectedPlanet.rotationSpeed}</div>
                </div>
            </div>
        </div>
    );
};

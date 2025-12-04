import { planets } from '../../data/planets';
import { useStore } from '../../store';

export const Controls = () => {
    const setSelectedPlanet = useStore((state) => state.setSelectedPlanet);

    return (
        <div style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '10px',
            background: 'rgba(0,0,0,0.3)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            padding: '15px',
            borderRadius: '30px',
            zIndex: 10,
            flexWrap: 'wrap',
            justifyContent: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
        }}>
            {planets.map((planet) => (
                <button
                    key={planet.name}
                    onClick={() => setSelectedPlanet(planet)}
                    style={{
                        background: 'rgba(255,255,255,0.1)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '20px',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                >
                    {planet.name}
                </button>
            ))}
        </div>
    );
};

export interface PlanetData {
    name: string;
    radius: number;
    distance: number;
    speed: number;
    color: string;
    rotationSpeed: number;
    description: string;
    rings?: {
        innerRadius: number;
        outerRadius: number;
        color: string;
    };
    moons?: {
        name: string;
        radius: number;
        distance: number;
        speed: number;
        color: string;
    }[];
}

export const planets: PlanetData[] = [
    {
        name: "Mercury",
        radius: 0.076,
        distance: 26,
        speed: 0.04,
        color: "#A5A5A5",
        rotationSpeed: 0.01,
        description: "The smallest planet in the Solar System and the closest to the Sun.",
    },
    {
        name: "Venus",
        radius: 0.19,
        distance: 32,
        speed: 0.015,
        color: "#E3BB76",
        rotationSpeed: 0.005,
        description: "The second planet from the Sun. It has a thick atmosphere.",
    },
    {
        name: "Earth",
        radius: 0.2,
        distance: 40,
        speed: 0.01,
        color: "#2233FF",
        rotationSpeed: 0.02,
        description: "Our home planet.",
        moons: [
            {
                name: "Moon",
                radius: 0.054,
                distance: 1.0,
                speed: 0.05,
                color: "#D6D6D6",
            },
        ],
    },
    {
        name: "Mars",
        radius: 0.106,
        distance: 50,
        speed: 0.008,
        color: "#E27B58",
        rotationSpeed: 0.018,
        description: "The Red Planet.",
    },
    {
        name: "Jupiter",
        radius: 2.24,
        distance: 70,
        speed: 0.004,
        color: "#C88B3A",
        rotationSpeed: 0.04,
        description: "The largest planet in the Solar System.",
    },
    {
        name: "Saturn",
        radius: 1.89,
        distance: 95,
        speed: 0.003,
        color: "#C5AB6E",
        rotationSpeed: 0.038,
        description: "Adorned with a complex system of icy rings.",
        rings: {
            innerRadius: 2.3,
            outerRadius: 4.5,
            color: "#C5AB6E",
        },
    },
    {
        name: "Uranus",
        radius: 0.8,
        distance: 120,
        speed: 0.002,
        color: "#4FD0E7",
        rotationSpeed: 0.03,
        description: "An ice giant with a tilt.",
    },
    {
        name: "Neptune",
        radius: 0.776,
        distance: 140,
        speed: 0.001,
        color: "#4B70DD",
        rotationSpeed: 0.032,
        description: "The most distant planet in the Solar System.",
    },
];

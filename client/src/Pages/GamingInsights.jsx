import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Alert, Spinner, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';
import GamingSummary from '../Components/GamingSummary';
import vaultApi from '../Services/VaultApi';

const GamingInsights = () => {
    const [vaultCollection, setVaultCollection] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        vaultApi.get('/')
            .then((response) => {
                setVaultCollection(response.data);
                setIsLoading(false);
            })
            .catch((error) => {
                console.error(error);
                setErrorMessage('Unable to load gaming statistics.');
                setIsLoading(false);
            });
    }, []);

    const chartColours = [
        '#6366f1',
        '#22c55e',
        '#f59e0b',
        '#ef4444',
        '#06b6d4',
        '#a855f7',
        '#ec4899',
        '#64748b'
    ];

    const statusData = [
        {
            name: 'Backlog',
            value: vaultCollection.filter(
                (game) => game.playStatus === 'Backlog'
            ).length,
            colour: '#64748b'
        },
        {
            name: 'Playing',
            value: vaultCollection.filter(
                (game) => game.playStatus === 'Playing'
            ).length,
            colour: '#6366f1'
        },
        {
            name: 'Completed',
            value: vaultCollection.filter(
                (game) => game.playStatus === 'Completed'
            ).length,
            colour: '#22c55e'
        },
        {
            name: 'Dropped',
            value: vaultCollection.filter(
                (game) => game.playStatus === 'Dropped'
            ).length,
            colour: '#ef4444'
        }
    ].filter((item) => item.value > 0);

    const genreNames = [...new Set(
        vaultCollection.map((game) => game.genre)
    )];

    const genreData = genreNames.map((genre) => ({
        name: genre,
        value: vaultCollection.filter(
            (game) => game.genre === genre
        ).length
    }));

    const platformNames = [...new Set(
        vaultCollection.map((game) => game.platform)
    )];

    const platformData = platformNames.map((platform) => ({
        name: platform,
        value: vaultCollection.filter(
            (game) => game.platform === platform
        ).length
    }));

    const hoursData = [...vaultCollection]
        .sort((a, b) => b.hoursPlayed - a.hoursPlayed)
        .slice(0, 5)
        .map((game) => ({
            name: game.gameTitle,
            hours: game.hoursPlayed || 0
        }));

    const ratingData = vaultCollection
        .filter((game) => game.personalRating > 0)
        .sort((a, b) => b.personalRating - a.personalRating)
        .slice(0, 5)
        .map((game) => ({
            name: game.gameTitle,
            rating: game.personalRating
        }));

    const unfinishedGames = vaultCollection.filter(
        (game) =>
            game.playStatus === 'Backlog' ||
            game.playStatus === 'Playing'
    );

    const remainingHours = unfinishedGames.reduce(
        (total, game) => total + Math.max(
            0,
            (game.estimatedHours || 0) - (game.hoursPlayed || 0)
        ),
        0
    );

    const totalHours = vaultCollection.reduce(
        (total, game) => total + (game.hoursPlayed || 0),
        0
    );

    const completedGames = vaultCollection.filter(
        (game) => game.playStatus === 'Completed'
    ).length;

    const completionRate = vaultCollection.length > 0
        ? Math.round((completedGames / vaultCollection.length) * 100)
        : 0;

    return (
        <Container className="mt-4 mb-5">
            <h1>Gaming Statistics</h1>
            <p className="text-muted mb-4">
                Explore your gaming habits, library and completion progress.
            </p>

            {isLoading && <Spinner animation="border" />}

            {errorMessage && (
                <Alert variant="danger">{errorMessage}</Alert>
            )}

            {!isLoading && !errorMessage && vaultCollection.length === 0 && (
                <Alert variant="info">
                    <p>Add some games to unlock your gaming statistics.</p>
                    <Button as={Link} to="/register-game">
                        Add a Game
                    </Button>
                </Alert>
            )}

            {!isLoading && !errorMessage && vaultCollection.length > 0 && (
                <>
                    <GamingSummary vaultCollection={vaultCollection} />

                    <Row className="g-3 mb-4">
                        <Col md={4}>
                            <Card className="h-100 shadow-sm summary-card">
                                <Card.Body>
                                    <h2 className="text-primary">
                                        {remainingHours} hrs
                                    </h2>
                                    <p className="text-muted mb-0">
                                        Estimated Remaining Hours
                                    </p>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col md={4}>
                            <Card className="h-100 shadow-sm summary-card">
                                <Card.Body>
                                    <h2 className="text-success">
                                        {completionRate}%
                                    </h2>
                                    <p className="text-muted mb-0">
                                        Library Completion Rate
                                    </p>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col md={4}>
                            <Card className="h-100 shadow-sm summary-card">
                                <Card.Body>
                                    <h2 className="text-primary">
                                        {(totalHours / 24).toFixed(1)} days
                                    </h2>
                                    <p className="text-muted mb-0">
                                        Total Gaming Time
                                    </p>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>

                    <Row className="g-4">
                        <Col lg={6}>
                            <Card className="h-100 shadow-sm analytics-card">
                                <Card.Body>
                                    <h4>Game Status Breakdown</h4>

                                    <ResponsiveContainer width="100%" height={300}>
                                        <PieChart>
                                            <Pie
                                                data={statusData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="45%"
                                                innerRadius={55}
                                                outerRadius={95}
                                                paddingAngle={3}
                                                label
                                            >
                                                {statusData.map((item) => (
                                                    <Cell
                                                        key={item.name}
                                                        fill={item.colour}
                                                    />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col lg={6}>
                            <Card className="h-100 shadow-sm analytics-card">
                                <Card.Body>
                                    <h4>Games by Genre</h4>

                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={genreData}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis allowDecimals={false} />
                                            <Tooltip />
                                            <Bar dataKey="value" name="Games">
                                                {genreData.map((item, index) => (
                                                    <Cell
                                                        key={item.name}
                                                        fill={chartColours[index % chartColours.length]}
                                                    />
                                                ))}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col lg={6}>
                            <Card className="h-100 shadow-sm analytics-card">
                                <Card.Body>
                                    <h4>Games by Platform</h4>

                                    <ResponsiveContainer width="100%" height={300}>
                                        <PieChart>
                                            <Pie
                                                data={platformData}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="45%"
                                                outerRadius={95}
                                                label
                                            >
                                                {platformData.map((item, index) => (
                                                    <Cell
                                                        key={item.name}
                                                        fill={chartColours[index % chartColours.length]}
                                                    />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col lg={6}>
                            <Card className="h-100 shadow-sm analytics-card">
                                <Card.Body>
                                    <h4>Most Played Games</h4>

                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart
                                            data={hoursData}
                                            layout="vertical"
                                            margin={{ left: 10, right: 20 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis type="number" />
                                            <YAxis
                                                type="category"
                                                dataKey="name"
                                                width={120}
                                                tick={{ fontSize: 11 }}
                                            />
                                            <Tooltip />
                                            <Bar
                                                dataKey="hours"
                                                name="Hours Played"
                                                fill="#6366f1"
                                                radius={[0, 5, 5, 0]}
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col xs={12}>
                            <Card className="shadow-sm analytics-card">
                                <Card.Body>
                                    <h4>Highest Rated Games</h4>

                                    {ratingData.length === 0 ? (
                                        <p className="text-muted">
                                            Rate some games to see your highest-rated titles.
                                        </p>
                                    ) : (
                                        <ResponsiveContainer width="100%" height={300}>
                                            <BarChart
                                                data={ratingData}
                                                layout="vertical"
                                                margin={{ left: 10, right: 20 }}
                                            >
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis
                                                    type="number"
                                                    domain={[0, 10]}
                                                />
                                                <YAxis
                                                    type="category"
                                                    dataKey="name"
                                                    width={130}
                                                    tick={{ fontSize: 12 }}
                                                />
                                                <Tooltip />
                                                <Bar
                                                    dataKey="rating"
                                                    name="Rating"
                                                    fill="#f59e0b"
                                                    radius={[0, 5, 5, 0]}
                                                />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    )}
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </>
            )}
        </Container>
    );
};

export default GamingInsights;
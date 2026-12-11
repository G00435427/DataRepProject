import { useState, useEffect } from 'react';
import { Container, Button, Alert, Spinner, Card, Row, Col, ProgressBar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import GamingSummary from '../Components/GamingSummary';
import VaultLibrary from '../Components/VaultLibrary';
import vaultApi from '../Services/VaultApi';

const VaultDashboard = () => {
    const [vaultCollection, setVaultCollection] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    const refreshVault = () => {
        return vaultApi.get('/')
            .then((response) => {
                setVaultCollection(response.data);
                setErrorMessage('');
                setIsLoading(false);
            })
            .catch((error) => {
                console.error(error);
                setErrorMessage('Unable to load your dashboard.');
                setIsLoading(false);
            });
    };

    useEffect(() => {
        refreshVault();
    }, []);

    const currentlyPlaying = vaultCollection.filter(
        (game) => game.playStatus === 'Playing'
    );

    const completedGames = vaultCollection.filter(
        (game) => game.playStatus === 'Completed'
    ).length;

    const completionRate = vaultCollection.length > 0
        ? Math.round((completedGames / vaultCollection.length) * 100)
        : 0;

    const ratedGames = vaultCollection.filter(
        (game) => game.personalRating > 0
    );

    const averageRating = ratedGames.length > 0
        ? (
            ratedGames.reduce(
                (total, game) => total + game.personalRating, 0
            ) / ratedGames.length
        ).toFixed(1)
        : 'N/A';

    return (
        <Container className="mt-4 mb-5">
            <div className="vault-hero mb-4">
                <h1>Welcome to GameVault</h1>

                <p>
                    Manage your collection, track your progress
                    and discover your next gaming adventure.
                </p>

                <div className="d-flex gap-2 flex-wrap">
                    <Button as={Link} to="/collection" variant="light">
                        View My Library
                    </Button>

                    <Button
                        as={Link}
                        to="/register-game"
                        variant="outline-light"
                    >
                        Add a Game
                    </Button>

                    <Button
                        as={Link}
                        to="/next-game"
                        variant="outline-light"
                    >
                        What to Play
                    </Button>
                </div>
            </div>

            {isLoading && <Spinner animation="border" />}

            {errorMessage && (
                <Alert variant="danger">{errorMessage}</Alert>
            )}

            {!isLoading && !errorMessage && (
                <>
                    <h2 className="mb-3">Your Vault at a Glance</h2>

                    <GamingSummary vaultCollection={vaultCollection} />

                    <Row className="g-3 mb-4">
                        <Col md={6}>
                            <Card className="h-100 shadow-sm">
                                <Card.Body>
                                    <h4>Library Completion</h4>

                                    <h2>{completionRate}%</h2>

                                    <ProgressBar
                                        now={completionRate}
                                        variant="success"
                                        className="mb-3"
                                    />

                                    <p className="text-muted mb-0">
                                        {completedGames} of {vaultCollection.length} games completed
                                    </p>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col md={6}>
                            <Card className="h-100 shadow-sm">
                                <Card.Body>
                                    <h4>Average Game Rating</h4>

                                    <h2>
                                        {averageRating === 'N/A'
                                            ? 'Not rated yet'
                                            : `${averageRating}/10`}
                                    </h2>

                                    <p className="text-muted mb-0">
                                        Based on {ratedGames.length} rated games
                                    </p>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>

                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h2>Currently Playing</h2>

                        <Button
                            as={Link}
                            to="/collection"
                            variant="outline-primary"
                        >
                            View Library
                        </Button>
                    </div>

                    {currentlyPlaying.length === 0 ? (
                        <Alert variant="info">
                            You have no games marked as currently playing.
                        </Alert>
                    ) : (
                        <VaultLibrary
                            vaultCollection={currentlyPlaying}
                            refreshVault={refreshVault}
                        />
                    )}
                </>
            )}
        </Container>
    );
};

export default VaultDashboard;
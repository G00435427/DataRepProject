import { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Form, Button, Alert, Spinner, Badge, ProgressBar } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import GameCover from '../Components/GameCover';
import vaultApi from '../Services/VaultApi';

const selectRandomGame = (games) => {
    const randomIndex = Math.floor(Math.random() * games.length);
    return games[randomIndex];
};

const NextGame = () => {
    const [vaultCollection, setVaultCollection] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    const [preferredGenre, setPreferredGenre] = useState('All');
    const [preferredPlatform, setPreferredPlatform] = useState('All');
    const [availableHours, setAvailableHours] = useState('');
    const [recommendationPriority, setRecommendationPriority] = useState('shortest');
    const [recommendations, setRecommendations] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);
    const [randomGame, setRandomGame] = useState(null);

    useEffect(() => {
        vaultApi.get('/')
            .then((response) => {
                setVaultCollection(response.data);
                setIsLoading(false);
            })
            .catch((error) => {
                console.error(error);
                setErrorMessage('Unable to load your game library.');
                setIsLoading(false);
            });
    }, []);

    const unfinishedGames = vaultCollection.filter(
        (game) =>
            game.playStatus === 'Backlog' ||
            game.playStatus === 'Playing'
    );

    const genres = [...new Set(
        unfinishedGames.map((game) => game.genre)
    )].sort();

    const platforms = [...new Set(
        unfinishedGames.map((game) => game.platform)
    )].sort();

    const clearRecommendations = () => {
        setRecommendations([]);
        setHasSearched(false);
        setRandomGame(null);
    };

    const getRemainingHours = (game) => {
        return Math.max(
            0,
            (game.estimatedHours || 0) - (game.hoursPlayed || 0)
        );
    };

    const getMatchingGames = () => {
        return unfinishedGames.filter((game) => {
            const matchesGenre =
                preferredGenre === 'All' ||
                game.genre === preferredGenre;

            const matchesPlatform =
                preferredPlatform === 'All' ||
                game.platform === preferredPlatform;

            const matchesTime =
                availableHours === '' ||
                (
                    game.estimatedHours > 0 &&
                    getRemainingHours(game) <= Number(availableHours)
                );

            return matchesGenre &&
                matchesPlatform &&
                matchesTime;
        });
    };

    const findRecommendations = (e) => {
        e.preventDefault();

        const matchingGames = getMatchingGames();

        if (recommendationPriority === 'shortest') {
            matchingGames.sort((a, b) => {
                const remainingA = a.estimatedHours > 0
                    ? getRemainingHours(a)
                    : Infinity;

                const remainingB = b.estimatedHours > 0
                    ? getRemainingHours(b)
                    : Infinity;

                return remainingA - remainingB;
            });
        } else if (recommendationPriority === 'rating') {
            matchingGames.sort(
                (a, b) => b.personalRating - a.personalRating
            );
        } else if (recommendationPriority === 'completion') {
            matchingGames.sort(
                (a, b) => b.completionPercent - a.completionPercent
            );
        } else if (recommendationPriority === 'favourites') {
            matchingGames.sort(
                (a, b) => Number(b.isFavourite) - Number(a.isFavourite)
            );
        }

        setRecommendations(matchingGames);
        setHasSearched(true);
        setRandomGame(null);
    };

    const pickRandomGame = () => {
        const matchingGames = getMatchingGames();

        if (matchingGames.length === 0) {
            setRandomGame(null);
            setRecommendations([]);
            setHasSearched(true);
            return;
        }

        setRandomGame(selectRandomGame(matchingGames));
        setRecommendations([]);
        setHasSearched(false);
    };

    const resetPreferences = () => {
        setPreferredGenre('All');
        setPreferredPlatform('All');
        setAvailableHours('');
        setRecommendationPriority('shortest');
        clearRecommendations();
    };

    const displayRecommendation = (game, index, isRandom = false) => {
        return (
            <Col md={6} lg={4} key={game._id}>
                <Card className="h-100 shadow-sm recommendation-card">
                    <GameCover
                        key={game.coverImage}
                        coverImage={game.coverImage}
                        gameTitle={game.gameTitle}
                    />

                    <Card.Body>
                        <Badge bg="primary" className="mb-2">
                            {isRandom
                                ? 'Random Pick'
                                : index === 0
                                    ? 'Top Match'
                                    : `Match ${index + 1}`}
                        </Badge>

                        <Card.Title>
                            {game.gameTitle} {game.isFavourite && '★'}
                        </Card.Title>

                        <p className="text-muted">
                            {game.genre} | {game.platform}
                        </p>

                        <p>Status: {game.playStatus}</p>

                        <p>
                            Rating: {game.personalRating > 0
                                ? `${game.personalRating}/10`
                                : 'Not rated'}
                        </p>

                        <p>
                            Estimated Remaining Time:
                            <strong className="ms-1">
                                {game.estimatedHours > 0
                                    ? `${getRemainingHours(game)} hours`
                                    : 'Unknown'}
                            </strong>
                        </p>

                        <p className="mb-1">Completion Progress</p>

                        <ProgressBar
                            now={game.completionPercent}
                            label={`${game.completionPercent}%`}
                            variant="success"
                            className="mb-3"
                        />

                        <div className="recommendation-reason">
                            <strong>Why this game?</strong>

                            <p className="mb-0 mt-1">
                                {game.playStatus === 'Playing'
                                    ? 'Continue your existing adventure.'
                                    : 'Discover a game from your backlog.'}

                                {game.isFavourite &&
                                    ' This is one of your favourites.'}

                                {availableHours !== '' &&
                                    ' It fits your estimated available time.'}
                            </p>
                        </div>
                    </Card.Body>

                    <Card.Footer>
                        <Button
                            as={Link}
                            to={`/modify-game/${game._id}`}
                            variant="primary"
                            className="w-100"
                        >
                            Update Game Progress
                        </Button>
                    </Card.Footer>
                </Card>
            </Col>
        );
    };

    return (
        <Container className="mt-4 mb-5">
            <div className="vault-hero mb-4">
                <h1>What Should I Play Next?</h1>

                <p className="mb-0">
                    Spend less time deciding and more time gaming.
                    Find your next adventure based on your preferences.
                </p>
            </div>

            {isLoading && <Spinner animation="border" />}

            {errorMessage && (
                <Alert variant="danger">{errorMessage}</Alert>
            )}

            {!isLoading && !errorMessage && unfinishedGames.length === 0 && (
                <Alert variant="info">
                    <p>
                        You have no unfinished games in your library.
                        Add a game or update your existing game statuses.
                    </p>

                    <Button as={Link} to="/collection">
                        View My Library
                    </Button>
                </Alert>
            )}

            {!isLoading && !errorMessage && unfinishedGames.length > 0 && (
                <>
                    <Card className="shadow-sm mb-4">
                        <Card.Body className="p-4">
                            <h3 className="mb-3">
                                Your Gaming Preferences
                            </h3>

                            <p className="text-muted">
                                Choose from {unfinishedGames.length} unfinished games
                                in your library.
                            </p>

                            <Form onSubmit={findRecommendations}>
                                <Row className="g-3">
                                    <Col md={6}>
                                        <Form.Group controlId="preferredGenre">
                                            <Form.Label>Preferred Genre</Form.Label>

                                            <Form.Select
                                                value={preferredGenre}
                                                onChange={(e) => {
                                                    setPreferredGenre(e.target.value);
                                                    clearRecommendations();
                                                }}
                                            >
                                                <option value="All">Any Genre</option>

                                                {genres.map((genre) => (
                                                    <option key={genre}>
                                                        {genre}
                                                    </option>
                                                ))}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    <Col md={6}>
                                        <Form.Group controlId="preferredPlatform">
                                            <Form.Label>Preferred Platform</Form.Label>

                                            <Form.Select
                                                value={preferredPlatform}
                                                onChange={(e) => {
                                                    setPreferredPlatform(e.target.value);
                                                    clearRecommendations();
                                                }}
                                            >
                                                <option value="All">Any Platform</option>

                                                {platforms.map((platform) => (
                                                    <option key={platform}>
                                                        {platform}
                                                    </option>
                                                ))}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>

                                    <Col md={6}>
                                        <Form.Group controlId="availableHours">
                                            <Form.Label>
                                                Hours Available to Finish a Game
                                            </Form.Label>

                                            <Form.Control
                                                type="number"
                                                min="1"
                                                step="1"
                                                placeholder="No time limit"
                                                value={availableHours}
                                                onChange={(e) => {
                                                    setAvailableHours(e.target.value);
                                                    clearRecommendations();
                                                }}
                                            />

                                            <Form.Text className="text-muted">
                                                Leave blank if you have no time limit.
                                            </Form.Text>
                                        </Form.Group>
                                    </Col>

                                    <Col md={6}>
                                        <Form.Group controlId="recommendationPriority">
                                            <Form.Label>Prioritise</Form.Label>

                                            <Form.Select
                                                value={recommendationPriority}
                                                onChange={(e) => {
                                                    setRecommendationPriority(e.target.value);
                                                    clearRecommendations();
                                                }}
                                            >
                                                <option value="shortest">
                                                    Shortest Remaining Time
                                                </option>

                                                <option value="rating">
                                                    Highest Rated
                                                </option>

                                                <option value="completion">
                                                    Closest to Completion
                                                </option>

                                                <option value="favourites">
                                                    Favourite Games
                                                </option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                </Row>

                                <div className="d-flex gap-2 flex-wrap mt-4">
                                    <Button type="submit" variant="primary">
                                        Find My Next Game
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="success"
                                        onClick={pickRandomGame}
                                        disabled={
                                            availableHours !== '' &&
                                            (
                                                Number(availableHours) < 1 ||
                                                !Number.isInteger(Number(availableHours))
                                            )
                                        }
                                    >
                                        Surprise Me
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline-secondary"
                                        onClick={resetPreferences}
                                    >
                                        Reset Preferences
                                    </Button>
                                </div>
                            </Form>
                        </Card.Body>
                    </Card>

                    {hasSearched && (
                        <div className="mb-4">
                            <h2>Your Recommendations</h2>

                            {recommendations.length === 0 ? (
                                <Alert variant="warning">
                                    No games match your preferences.
                                    Try changing your genre, platform or available hours.
                                </Alert>
                            ) : (
                                <>
                                    <p className="text-muted">
                                        Found {recommendations.length} matching games.
                                    </p>

                                    <Row className="g-4">
                                        {recommendations.map((game, index) =>
                                            displayRecommendation(game, index)
                                        )}
                                    </Row>
                                </>
                            )}
                        </div>
                    )}

                    {randomGame && (
                        <div className="mb-4">
                            <h2>Your Random Game Pick</h2>

                            <p className="text-muted">
                                Randomly selected from games matching your preferences.
                            </p>

                            <Row className="g-4">
                                {displayRecommendation(randomGame, 0, true)}
                            </Row>
                        </div>
                    )}
                </>
            )}
        </Container>
    );
};

export default NextGame;
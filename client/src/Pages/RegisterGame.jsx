import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Container, Form, Button, Row, Col, Alert, Spinner } from 'react-bootstrap';
import vaultApi from '../Services/VaultApi';

const RegisterGame = () => {
    const [gameTitle, setGameTitle] = useState('');
    const [genre, setGenre] = useState('');
    const [platform, setPlatform] = useState('');
    const [releaseYear, setReleaseYear] = useState('');
    const [coverImage, setCoverImage] = useState('');
    const [playStatus, setPlayStatus] = useState('Backlog');
    const [personalRating, setPersonalRating] = useState(0);
    const [hoursPlayed, setHoursPlayed] = useState(0);
    const [estimatedHours, setEstimatedHours] = useState(0);
    const [completionPercent, setCompletionPercent] = useState(0);
    const [isFavourite, setIsFavourite] = useState(false);
    const [personalNotes, setPersonalNotes] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = Boolean(id);

    const [isLoading, setIsLoading] = useState(isEditing);
    const [loadFailed, setLoadFailed] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (id) {
            vaultApi.get(`/${id}`)
                .then((response) => {
                    const game = response.data;

                    setGameTitle(game.gameTitle);
                    setGenre(game.genre);
                    setPlatform(game.platform);
                    setReleaseYear(game.releaseYear ?? '');
                    setCoverImage(game.coverImage ?? '');
                    setPlayStatus(game.playStatus ?? 'Backlog');
                    setPersonalRating(game.personalRating ?? 0);
                    setHoursPlayed(game.hoursPlayed ?? 0);
                    setEstimatedHours(game.estimatedHours ?? 0);
                    setCompletionPercent(game.completionPercent ?? 0);
                    setIsFavourite(game.isFavourite ?? false);
                    setPersonalNotes(game.personalNotes ?? '');
                    setIsLoading(false);
                })
                .catch((error) => {
                    setErrorMessage(
                        error.response?.data?.message ||
                        'Unable to load the game.'
                    );

                    setLoadFailed(true);
                    setIsLoading(false);
                });
        }
    }, [id]);

    const submitVaultGame = (e) => {
        e.preventDefault();
        setErrorMessage('');

        if (!gameTitle.trim()) {
            setErrorMessage('Please enter a game title.');
            return;
        }

        setIsSaving(true);

        const newVaultGame = {
            gameTitle: gameTitle.trim(),
            genre,
            platform,
            releaseYear: releaseYear === '' ? null : Number(releaseYear),
            coverImage: coverImage.trim(),
            playStatus,
            personalRating: Number(personalRating),
            hoursPlayed: Number(hoursPlayed),
            estimatedHours: Number(estimatedHours),
            completionPercent: Number(completionPercent),
            isFavourite,
            personalNotes: personalNotes.trim()
        };

        if (isEditing) {
            vaultApi.put(`/${id}`, newVaultGame)
                .then(() => {
                    navigate('/collection');
                })
                .catch((error) => {
                    setErrorMessage(
                        error.response?.data?.message ||
                        'Unable to update the game. Please try again.'
                    );

                    setIsSaving(false);
                });
        } else {
            vaultApi.post('/', newVaultGame)
                .then(() => {
                    navigate('/collection');
                })
                .catch((error) => {
                    setErrorMessage(
                        error.response?.data?.message ||
                        'Unable to add the game. Please try again.'
                    );

                    setIsSaving(false);
                });
        }
    };

    return (
        <Container className="mt-4 mb-5">
            <h1>{isEditing ? 'Edit Game' : 'Add a Game'}</h1>

            <p className="text-muted mb-4">
                {isEditing
                    ? 'Update your game details and track your progress.'
                    : 'Add a new game to your personal gaming library.'}
            </p>

            {errorMessage && (
                <Alert variant="danger">
                    {errorMessage}
                </Alert>
            )}

            {isLoading && <Spinner animation="border" />}

            {loadFailed && (
                <Button
                    variant="outline-secondary"
                    onClick={() => navigate('/collection')}
                >
                    Back to Library
                </Button>
            )}

            {!isLoading && !loadFailed && (
                <Form onSubmit={submitVaultGame}>
                    <fieldset disabled={isSaving}>
                        <Row className="mb-3">
                            <Col md={8}>
                                <Form.Group controlId="gameTitle">
                                    <Form.Label>Game Title</Form.Label>

                                    <Form.Control
                                        type="text"
                                        placeholder="Enter game title"
                                        value={gameTitle}
                                        onChange={(e) => setGameTitle(e.target.value)}
                                        maxLength={150}
                                        required
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={4}>
                                <Form.Group controlId="releaseYear">
                                    <Form.Label>Release Year</Form.Label>

                                    <Form.Control
                                        type="number"
                                        min="1950"
                                        max="2100"
                                        placeholder="2026"
                                        value={releaseYear}
                                        onChange={(e) => setReleaseYear(e.target.value)}
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row className="mb-3">
                            <Col md={6}>
                                <Form.Group controlId="genre">
                                    <Form.Label>Genre</Form.Label>

                                    <Form.Select
                                        value={genre}
                                        onChange={(e) => setGenre(e.target.value)}
                                        required
                                    >
                                        <option value="">Select a genre</option>
                                        <option>Action</option>
                                        <option>Adventure</option>
                                        <option>RPG</option>
                                        <option>Shooter</option>
                                        <option>Sports</option>
                                        <option>Racing</option>
                                        <option>Strategy</option>
                                        <option>Simulation</option>
                                        <option>Horror</option>
                                        <option>Puzzle</option>
                                        <option>Platformer</option>
                                        <option>Other</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group controlId="platform">
                                    <Form.Label>Platform</Form.Label>

                                    <Form.Select
                                        value={platform}
                                        onChange={(e) => setPlatform(e.target.value)}
                                        required
                                    >
                                        <option value="">Select a platform</option>
                                        <option>PC</option>
                                        <option>PS5</option>
                                        <option>PS4</option>
                                        <option>Xbox Series X/S</option>
                                        <option>Xbox One</option>
                                        <option>Nintendo Switch</option>
                                        <option>Nintendo Switch 2</option>
                                        <option>Mobile</option>
                                        <option>Other</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group
                            className="mb-3"
                            controlId="coverImage"
                        >
                            <Form.Label>Cover Image URL</Form.Label>

                            <Form.Control
                                type="url"
                                placeholder="https://example.com/game-cover.jpg"
                                value={coverImage}
                                onChange={(e) => setCoverImage(e.target.value)}
                            />

                            <Form.Text className="text-muted">
                                Enter a direct image URL or leave this field blank.
                            </Form.Text>
                        </Form.Group>

                        <Row className="mb-3">
                            <Col md={6}>
                                <Form.Group controlId="playStatus">
                                    <Form.Label>Play Status</Form.Label>

                                    <Form.Select
                                        value={playStatus}
                                        onChange={(e) => setPlayStatus(e.target.value)}
                                    >
                                        <option>Backlog</option>
                                        <option>Playing</option>
                                        <option>Completed</option>
                                        <option>Dropped</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group controlId="personalRating">
                                    <Form.Label>
                                        Personal Rating (0-10)
                                    </Form.Label>

                                    <Form.Control
                                        type="number"
                                        min="0"
                                        max="10"
                                        step="0.5"
                                        value={personalRating}
                                        onChange={(e) => setPersonalRating(e.target.value)}
                                    />

                                    <Form.Text className="text-muted">
                                        Leave at 0 if you have not rated this game.
                                    </Form.Text>
                                </Form.Group>
                            </Col>
                        </Row>

                        <Row className="mb-3">
                            <Col md={4}>
                                <Form.Group controlId="hoursPlayed">
                                    <Form.Label>Hours Played</Form.Label>

                                    <Form.Control
                                        type="number"
                                        min="0"
                                        step="0.5"
                                        value={hoursPlayed}
                                        onChange={(e) => setHoursPlayed(e.target.value)}
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={4}>
                                <Form.Group controlId="estimatedHours">
                                    <Form.Label>
                                        Estimated Total Hours
                                    </Form.Label>

                                    <Form.Control
                                        type="number"
                                        min="0"
                                        step="0.5"
                                        value={estimatedHours}
                                        onChange={(e) => setEstimatedHours(e.target.value)}
                                    />

                                    <Form.Text className="text-muted">
                                        Leave at 0 if unknown.
                                    </Form.Text>
                                </Form.Group>
                            </Col>

                            <Col md={4}>
                                <Form.Group controlId="completionPercent">
                                    <Form.Label>Completion (%)</Form.Label>

                                    <Form.Control
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={completionPercent}
                                        onChange={(e) => setCompletionPercent(e.target.value)}
                                    />
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group
                            className="mb-3"
                            controlId="isFavourite"
                        >
                            <Form.Check
                                type="checkbox"
                                label="Add to favourites"
                                checked={isFavourite}
                                onChange={(e) => setIsFavourite(e.target.checked)}
                            />
                        </Form.Group>

                        <Form.Group
                            className="mb-4"
                            controlId="personalNotes"
                        >
                            <Form.Label>Personal Notes</Form.Label>

                            <Form.Control
                                as="textarea"
                                rows={4}
                                maxLength={2000}
                                placeholder="Write your thoughts about this game..."
                                value={personalNotes}
                                onChange={(e) => setPersonalNotes(e.target.value)}
                            />

                            <Form.Text className="text-muted">
                                {personalNotes.length}/2000 characters
                            </Form.Text>
                        </Form.Group>

                        <div className="d-flex gap-2">
                            <Button
                                type="submit"
                                variant="primary"
                                disabled={isSaving}
                            >
                                {isSaving
                                    ? 'Saving...'
                                    : isEditing
                                        ? 'Save Changes'
                                        : 'Add Game'}
                            </Button>

                            <Button
                                type="button"
                                variant="outline-secondary"
                                onClick={() => navigate('/collection')}
                            >
                                Cancel
                            </Button>
                        </div>
                    </fieldset>
                </Form>
            )}
        </Container>
    );
};

export default RegisterGame;
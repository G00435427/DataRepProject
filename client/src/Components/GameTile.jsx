import { useState } from 'react';
import { Card, Button, Badge, ProgressBar, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import GameCover from './GameCover';
import vaultApi from '../Services/VaultApi';

const GameTile = (props) => {
    const game = props.gameDetails;

    const [isUpdating, setIsUpdating] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const removeVaultGame = () => {
        if (window.confirm(`Are you sure you want to delete ${game.gameTitle}?`)) {
            setIsUpdating(true);
            setErrorMessage('');

            vaultApi.delete(`/${game._id}`)
                .then(() => {
                    props.refreshVault();
                })
                .catch((error) => {
                    setErrorMessage(
                        error.response?.data?.message ||
                        'Unable to delete game. Please try again.'
                    );
                })
                .finally(() => {
                    setIsUpdating(false);
                });
        }
    };

    const toggleFavourite = () => {
        setIsUpdating(true);
        setErrorMessage('');

        vaultApi.put(`/${game._id}`, {
            isFavourite: !game.isFavourite
        })
            .then(() => {
                props.refreshVault();
            })
            .catch((error) => {
                setErrorMessage(
                    error.response?.data?.message ||
                    'Unable to update favourite. Please try again.'
                );
            })
            .finally(() => {
                setIsUpdating(false);
            });
    };

    const statusColour = {
        Backlog: 'secondary',
        Playing: 'primary',
        Completed: 'success',
        Dropped: 'danger'
    };

    return (
        <Card className="h-100 shadow-sm game-tile">
            <GameCover
                key={game.coverImage}
                coverImage={game.coverImage}
                gameTitle={game.gameTitle}
            />

            <Card.Body>
                <div className="d-flex justify-content-between align-items-start mb-2">
                    <Card.Title>{game.gameTitle}</Card.Title>

                    <Button
                        variant={game.isFavourite ? 'warning' : 'outline-secondary'}
                        size="sm"
                        onClick={toggleFavourite}
                        disabled={isUpdating}
                        title={game.isFavourite ? 'Remove favourite' : 'Add favourite'}
                        aria-label={game.isFavourite ? 'Remove favourite' : 'Add favourite'}
                        aria-pressed={game.isFavourite}
                    >
                        {game.isFavourite ? '★' : '☆'}
                    </Button>
                </div>

                <Card.Subtitle className="mb-3 text-muted">
                    {game.platform} | {game.genre}
                    {game.releaseYear && ` | ${game.releaseYear}`}
                </Card.Subtitle>

                <Badge
                    bg={statusColour[game.playStatus] || 'secondary'}
                    className="mb-3"
                >
                    {game.playStatus}
                </Badge>

                <p>
                    Rating: {game.personalRating > 0
                        ? `${game.personalRating}/10`
                        : 'Not rated'}
                </p>

                <p>Hours Played: {game.hoursPlayed}</p>

                <p>
                    Estimated Hours: {game.estimatedHours > 0
                        ? game.estimatedHours
                        : 'Unknown'}
                </p>

                <p className="mb-1">Completion Progress</p>

                <ProgressBar
                    now={game.completionPercent}
                    label={`${game.completionPercent}%`}
                    variant="success"
                    className="mb-3"
                />

                <Card.Text>{game.personalNotes}</Card.Text>

                {errorMessage && (
                    <Alert variant="danger" className="mt-3">
                        {errorMessage}
                    </Alert>
                )}
            </Card.Body>

            <Card.Footer className="d-flex gap-2 flex-wrap">
                <Button
                    variant="outline-primary"
                    as={Link}
                    to={`/modify-game/${game._id}`}
                    disabled={isUpdating}
                >
                    Edit Game
                </Button>

                <Button
                    variant="outline-danger"
                    onClick={removeVaultGame}
                    disabled={isUpdating}
                >
                    Delete Game
                </Button>
            </Card.Footer>
        </Card>
    );
};

export default GameTile;
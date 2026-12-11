import { Card, Row, Col } from 'react-bootstrap';
import {
    FiGrid,
    FiPlayCircle,
    FiCheckCircle,
    FiLayers,
    FiStar,
    FiClock
} from 'react-icons/fi';

const GamingSummary = (props) => {
    const games = props.vaultCollection;

    const totalGames = games.length;

    const completedGames = games.filter(
        (game) => game.playStatus === 'Completed'
    ).length;

    const playingGames = games.filter(
        (game) => game.playStatus === 'Playing'
    ).length;

    const backlogGames = games.filter(
        (game) => game.playStatus === 'Backlog'
    ).length;

    const favouriteGames = games.filter(
        (game) => game.isFavourite
    ).length;

    const totalHours = games.reduce(
        (total, game) => total + (game.hoursPlayed || 0), 0
    );

    const summaryItems = [
        {
            label: 'Total Games',
            value: totalGames,
            colour: 'primary',
            icon: FiGrid
        },
        {
            label: 'Currently Playing',
            value: playingGames,
            colour: 'info',
            icon: FiPlayCircle
        },
        {
            label: 'Completed',
            value: completedGames,
            colour: 'success',
            icon: FiCheckCircle
        },
        {
            label: 'Backlog',
            value: backlogGames,
            colour: 'secondary',
            icon: FiLayers
        },
        {
            label: 'Favourites',
            value: favouriteGames,
            colour: 'warning',
            icon: FiStar
        },
        {
            label: 'Hours Played',
            value: totalHours,
            colour: 'primary',
            icon: FiClock
        }
    ];

    return (
        <Row className="g-3 mb-4">
            {summaryItems.map((item) => {
                const SummaryIcon = item.icon;

                return (
                    <Col xs={6} md={4} lg={2} key={item.label}>
                        <Card className="h-100 shadow-sm summary-card">
                            <Card.Body>
                                <SummaryIcon
                                    size={24}
                                    className={`text-${item.colour} mb-3`}
                                />

                                <h2 className={`text-${item.colour}`}>
                                    {item.value}
                                </h2>

                                <p className="text-muted mb-0">
                                    {item.label}
                                </p>
                            </Card.Body>
                        </Card>
                    </Col>
                );
            })}
        </Row>
    );
};

export default GamingSummary;
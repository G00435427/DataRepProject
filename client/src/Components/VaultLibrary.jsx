import { Row, Col } from 'react-bootstrap';
import GameTile from './GameTile';

const VaultLibrary = (props) => {
    return (
        <Row className="g-4">
            {props.vaultCollection.map((game) => (
                <Col xs={12} sm={6} lg={4} xl={3} key={game._id}>
                    <GameTile
                        gameDetails={game}
                        refreshVault={props.refreshVault}
                    />
                </Col>
            ))}
        </Row>
    );
};

export default VaultLibrary;
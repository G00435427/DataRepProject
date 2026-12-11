import { Form, Row, Col, Button, Card } from 'react-bootstrap';

const LibraryFilters = (props) => {
    return (
        <Card className="mb-4 shadow-sm">
            <Card.Body>
                <Row className="g-3">
                    <Col md={6} lg={4}>
                        <Form.Group>
                            <Form.Label>Search Games</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Search by game title..."
                                value={props.searchText}
                                onChange={(e) => props.setSearchText(e.target.value)}
                            />
                        </Form.Group>
                    </Col>

                    <Col md={6} lg={2}>
                        <Form.Group>
                            <Form.Label>Genre</Form.Label>
                            <Form.Select
                                value={props.selectedGenre}
                                onChange={(e) => props.setSelectedGenre(e.target.value)}
                            >
                                <option value="All">All Genres</option>
                                {props.genres.map((genre) => (
                                    <option key={genre}>{genre}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>

                    <Col md={6} lg={2}>
                        <Form.Group>
                            <Form.Label>Platform</Form.Label>
                            <Form.Select
                                value={props.selectedPlatform}
                                onChange={(e) => props.setSelectedPlatform(e.target.value)}
                            >
                                <option value="All">All Platforms</option>
                                {props.platforms.map((platform) => (
                                    <option key={platform}>{platform}</option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                    </Col>

                    <Col md={6} lg={2}>
                        <Form.Group>
                            <Form.Label>Status</Form.Label>
                            <Form.Select
                                value={props.selectedStatus}
                                onChange={(e) => props.setSelectedStatus(e.target.value)}
                            >
                                <option value="All">All Statuses</option>
                                <option>Backlog</option>
                                <option>Playing</option>
                                <option>Completed</option>
                                <option>Dropped</option>
                            </Form.Select>
                        </Form.Group>
                    </Col>

                    <Col md={6} lg={2}>
                        <Form.Group>
                            <Form.Label>Sort By</Form.Label>
                            <Form.Select
                                value={props.sortOption}
                                onChange={(e) => props.setSortOption(e.target.value)}
                            >
                                <option value="default">Default</option>
                                <option value="titleAZ">Title A-Z</option>
                                <option value="titleZA">Title Z-A</option>
                                <option value="rating">Highest Rated</option>
                                <option value="newest">Newest Release</option>
                                <option value="oldest">Oldest Release</option>
                                <option value="hours">Most Played</option>
                                <option value="completion">Most Completed</option>
                            </Form.Select>
                        </Form.Group>
                    </Col>
                </Row>

                <div className="d-flex justify-content-between align-items-center mt-3">
                    <Form.Check
                        type="checkbox"
                        label="Favourites only"
                        checked={props.favouritesOnly}
                        onChange={(e) => props.setFavouritesOnly(e.target.checked)}
                    />

                    <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={props.resetFilters}
                    >
                        Reset Filters
                    </Button>
                </div>
            </Card.Body>
        </Card>
    );
};

export default LibraryFilters;
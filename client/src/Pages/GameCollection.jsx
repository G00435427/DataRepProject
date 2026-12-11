import { useState, useEffect } from 'react';
import { Container, Button, Alert, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import VaultLibrary from '../Components/VaultLibrary';
import LibraryFilters from '../Components/LibraryFilters';
import vaultApi from '../Services/VaultApi';

const GameCollection = () => {
    const [vaultCollection, setVaultCollection] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    const [searchText, setSearchText] = useState('');
    const [selectedGenre, setSelectedGenre] = useState('All');
    const [selectedPlatform, setSelectedPlatform] = useState('All');
    const [selectedStatus, setSelectedStatus] = useState('All');
    const [sortOption, setSortOption] = useState('default');
    const [favouritesOnly, setFavouritesOnly] = useState(false);

    const refreshVault = () => {
        return vaultApi.get('/')
            .then((response) => {
                setVaultCollection(response.data);
                setErrorMessage('');
                setIsLoading(false);
            })
            .catch((error) => {
                console.error(error);
                setErrorMessage('Unable to load your game library.');
                setIsLoading(false);
            });
    };

    useEffect(() => {
        refreshVault();
    }, []);

    const genres = [...new Set(
        vaultCollection.map((game) => game.genre)
    )].sort();

    const platforms = [...new Set(
        vaultCollection.map((game) => game.platform)
    )].sort();

    const resetFilters = () => {
        setSearchText('');
        setSelectedGenre('All');
        setSelectedPlatform('All');
        setSelectedStatus('All');
        setSortOption('default');
        setFavouritesOnly(false);
    };

    const filteredCollection = vaultCollection.filter((game) => {
        const matchesSearch = game.gameTitle
            .toLowerCase()
            .includes(searchText.trim().toLowerCase());

        const matchesGenre =
            selectedGenre === 'All' ||
            game.genre === selectedGenre;

        const matchesPlatform =
            selectedPlatform === 'All' ||
            game.platform === selectedPlatform;

        const matchesStatus =
            selectedStatus === 'All' ||
            game.playStatus === selectedStatus;

        const matchesFavourite =
            !favouritesOnly || game.isFavourite;

        return matchesSearch &&
            matchesGenre &&
            matchesPlatform &&
            matchesStatus &&
            matchesFavourite;
    });

    if (sortOption === 'titleAZ') {
        filteredCollection.sort(
            (a, b) => a.gameTitle.localeCompare(b.gameTitle)
        );
    } else if (sortOption === 'titleZA') {
        filteredCollection.sort(
            (a, b) => b.gameTitle.localeCompare(a.gameTitle)
        );
    } else if (sortOption === 'rating') {
        filteredCollection.sort(
            (a, b) => b.personalRating - a.personalRating
        );
    } else if (sortOption === 'newest') {
        filteredCollection.sort(
            (a, b) => (b.releaseYear || 0) - (a.releaseYear || 0)
        );
    } else if (sortOption === 'oldest') {
        filteredCollection.sort(
            (a, b) =>
                (a.releaseYear || Infinity) -
                (b.releaseYear || Infinity)
        );
    } else if (sortOption === 'hours') {
        filteredCollection.sort(
            (a, b) => b.hoursPlayed - a.hoursPlayed
        );
    } else if (sortOption === 'completion') {
        filteredCollection.sort(
            (a, b) => b.completionPercent - a.completionPercent
        );
    }

    return (
        <Container className="mt-4 mb-5">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h1>My Game Library</h1>

                    <p className="text-muted">
                        {vaultCollection.length} games in your vault
                    </p>
                </div>

                <Button as={Link} to="/register-game">
                    Add Game
                </Button>
            </div>

            {isLoading && <Spinner animation="border" />}

            {errorMessage && (
                <Alert variant="danger">{errorMessage}</Alert>
            )}

            {!isLoading && !errorMessage && (
                <>
                    <LibraryFilters
                        searchText={searchText}
                        setSearchText={setSearchText}
                        selectedGenre={selectedGenre}
                        setSelectedGenre={setSelectedGenre}
                        selectedPlatform={selectedPlatform}
                        setSelectedPlatform={setSelectedPlatform}
                        selectedStatus={selectedStatus}
                        setSelectedStatus={setSelectedStatus}
                        sortOption={sortOption}
                        setSortOption={setSortOption}
                        favouritesOnly={favouritesOnly}
                        setFavouritesOnly={setFavouritesOnly}
                        genres={genres}
                        platforms={platforms}
                        resetFilters={resetFilters}
                    />

                    <p className="text-muted">
                        Showing {filteredCollection.length} of {vaultCollection.length} games
                    </p>

                    {vaultCollection.length === 0 ? (
                        <Alert variant="info">
                            Your game library is empty.
                            Add your first game to get started.
                        </Alert>
                    ) : filteredCollection.length === 0 ? (
                        <Alert variant="warning">
                            No games match your selected filters.
                        </Alert>
                    ) : (
                        <VaultLibrary
                            vaultCollection={filteredCollection}
                            refreshVault={refreshVault}
                        />
                    )}
                </>
            )}
        </Container>
    );
};

export default GameCollection;
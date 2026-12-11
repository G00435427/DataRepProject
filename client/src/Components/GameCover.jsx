import { useState } from 'react';
import { IoGameControllerOutline } from 'react-icons/io5';

const GameCover = (props) => {
    const [imageFailed, setImageFailed] = useState(false);

    if (!props.coverImage || imageFailed) {
        return (
            <div className="game-cover-placeholder">
                <IoGameControllerOutline size={55} />

                <span>{props.gameTitle}</span>

                <small>Cover unavailable</small>
            </div>
        );
    }

    return (
        <img
            src={props.coverImage}
            alt={`${props.gameTitle} cover`}
            className="game-cover"
            onError={() => setImageFailed(true)}
            loading="lazy"
        />
    );
};

export default GameCover;
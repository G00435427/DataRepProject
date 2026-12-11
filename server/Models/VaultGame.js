const mongoose = require('mongoose');

const vaultGameSchema = new mongoose.Schema({
    gameTitle: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150
    },
    genre: {
        type: String,
        required: true,
        trim: true
    },
    platform: {
        type: String,
        required: true,
        trim: true
    },
    releaseYear: {
        type: Number,
        min: 1950,
        max: 2100
    },
    coverImage: {
        type: String,
        trim: true,
        default: '',
        validate: {
            validator: function (value) {
                if (!value) {
                    return true;
                }

                try {
                    const imageUrl = new URL(value);

                    return imageUrl.protocol === 'https:' ||
                        imageUrl.protocol === 'http:';
                } catch {
                    return false;
                }
            },
            message: 'Please enter a valid image URL.'
        }
    },
    playStatus: {
        type: String,
        enum: ['Backlog', 'Playing', 'Completed', 'Dropped'],
        default: 'Backlog'
    },
    personalRating: {
        type: Number,
        min: 0,
        max: 10,
        default: 0
    },
    hoursPlayed: {
        type: Number,
        min: 0,
        default: 0
    },
    estimatedHours: {
        type: Number,
        min: 0,
        default: 0
    },
    completionPercent: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    isFavourite: {
        type: Boolean,
        default: false
    },
    personalNotes: {
        type: String,
        trim: true,
        maxlength: 2000,
        default: ''
    }
});

const VaultGame = mongoose.model('VaultGame', vaultGameSchema);

module.exports = VaultGame;
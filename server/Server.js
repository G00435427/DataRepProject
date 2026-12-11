const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const VaultGame = require('./Models/VaultGame');

require('dotenv').config();

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

app.get('/api/vault-status', (req, res) => {
    res.json({
        message: 'GameVault API is running',
        databaseConnected: mongoose.connection.readyState === 1
    });
});

app.get('/api/vault', async (req, res) => {
    try {
        const games = await VaultGame.find({});
        res.json(games);
    } catch (error) {
        res.status(500).json({
            message: 'Unable to retrieve your game library.'
        });
    }
});

app.get('/api/vault/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid game ID.'
            });
        }

        const game = await VaultGame.findById(req.params.id);

        if (!game) {
            return res.status(404).json({
                message: 'Game not found.'
            });
        }

        res.json(game);
    } catch (error) {
        res.status(500).json({
            message: 'Unable to retrieve the game.'
        });
    }
});

app.post('/api/vault', async (req, res) => {
    try {
        const newVaultGame = new VaultGame(req.body);
        const savedGame = await newVaultGame.save();

        res.status(201).json(savedGame);
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: 'Unable to add the game.'
        });
    }
});

app.put('/api/vault/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid game ID.'
            });
        }

        const updatedGame = await VaultGame.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedGame) {
            return res.status(404).json({
                message: 'Game not found.'
            });
        }

        res.json(updatedGame);
    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: 'Unable to update the game.'
        });
    }
});

app.delete('/api/vault/:id', async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: 'Invalid game ID.'
            });
        }

        const deletedGame = await VaultGame.findByIdAndDelete(
            req.params.id
        );

        if (!deletedGame) {
            return res.status(404).json({
                message: 'Game not found.'
            });
        }

        res.json({
            message: 'Game deleted successfully.'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Unable to delete the game.'
        });
    }
});

const startVaultServer = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log('Connected to GameVault MongoDB database');

        app.listen(PORT, () => {
            console.log(`GameVault server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Database connection failed:', error.message);
        process.exit(1);
    }
};

startVaultServer();
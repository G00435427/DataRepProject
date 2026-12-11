import { BrowserRouter, Routes, Route } from 'react-router-dom';
import VaultNavigation from './Components/VaultNavigation';
import VaultDashboard from './Pages/VaultDashboard';
import GameCollection from './Pages/GameCollection';
import RegisterGame from './Pages/RegisterGame';
import GamingInsights from './Pages/GamingInsights';
import NextGame from './Pages/NextGame';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

function App() {
    return (
        <BrowserRouter>
            <VaultNavigation />

            <Routes>
                <Route path="/" element={<VaultDashboard />} />
                <Route path="/collection" element={<GameCollection />} />
                <Route path="/register-game" element={<RegisterGame />} />
                <Route path="/modify-game/:id" element={<RegisterGame />} />
                <Route path="/gaming-insights" element={<GamingInsights />} />
                <Route path="/next-game" element={<NextGame />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
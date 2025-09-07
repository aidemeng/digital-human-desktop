import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './globals.css';
import './i18n'; // 初始化 i18n

// 导入页面组件
import HomePage from './pages/home/page';
import AvatarsPage from './pages/avatars/page';
import CreatePage from './pages/create/page';
import VideoPage from './pages/video/page';
import PricingPage from './pages/pricing/page';

// 导入布局组件
import ClientLayout from './components/layout/ClientLayout';

function App() {
  return (
    <Router>
      <div className="App">
        <ClientLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/templates" element={<AvatarsPage />} />
            <Route path="/create" element={<CreatePage />} />
            <Route path="/video" element={<VideoPage />} />
            <Route path="/pricing" element={<PricingPage />} />
          </Routes>
        </ClientLayout>
        <Toaster />
      </div>
    </Router>
  );
}

export default App;

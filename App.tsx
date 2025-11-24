import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useNavigate, Link } from 'react-router-dom';
import Header from './components/Header';
import { StorageService } from './services/storageService';
import { Pack, PackType, Order, OrderStatus, PaymentMethod, BankDetails } from './types';
import { 
    Diamond, 
    Crown, 
    CheckCircle2, 
    CreditCard, 
    Upload, 
    Search, 
    Trash2, 
    Plus, 
    Edit, 
    Save, 
    X,
    Banknote,
    History,
    Gamepad2,
    ShoppingCart,
    ShoppingBag
} from 'lucide-react';

// --- Sub-components defined here for simplicity in single-file logic where tightly coupled ---

// 1. Pack Card Component
const PackCard: React.FC<{ 
    pack: Pack; 
    onAdd: (pack: Pack) => void;
}> = ({ pack, onAdd }) => (
    <div 
        className="relative group overflow-hidden rounded-xl border-2 border-slate-700 bg-slate-800/40 hover:border-cyan-400/50 hover:shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all duration-300 transform hover:-translate-y-1 flex flex-col"
    >
        <div className="aspect-square w-full overflow-hidden bg-slate-900/50 relative">
             {/* Neon Glow effect behind image */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-80 z-10"></div>
            <img 
                src={pack.imageUrl} 
                alt={pack.name} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
        </div>
        <div className="p-4 relative z-20 flex-1 flex flex-col">
            <h3 className="font-bold text-lg text-slate-100 group-hover:text-cyan-300 transition-colors brand-font">{pack.name}</h3>
            {pack.type === PackType.MEMBERSHIP && pack.description && (
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{pack.description}</p>
            )}
            <div className="mt-auto pt-3">
                <div className="flex justify-between items-end mb-3">
                    <span className="text-yellow-400 font-bold text-xl drop-shadow-sm">LKR {pack.price}</span>
                    <span className="text-xs bg-slate-700/50 px-2 py-1 rounded border border-slate-600">
                        {pack.type === PackType.DIAMOND ? 'Top-Up' : 'Member'}
                    </span>
                </div>
                <button 
                    onClick={() => onAdd(pack)}
                    className="w-full py-2 rounded-lg bg-slate-700 hover:bg-cyan-600 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 group-hover:shadow-lg group-hover:shadow-cyan-500/25 active:scale-95"
                >
                    <Plus size={16} /> Add to Cart
                </button>
            </div>
        </div>
    </div>
);

// 2. Customer Page
const CustomerHome: React.FC = () => {
    const [packs, setPacks] = useState<Pack[]>([]);
    const [filter, setFilter] = useState<PackType>(PackType.DIAMOND);
    
    // Cart State
    const [cart, setCart] = useState<Pack[]>([]);
    
    const [uid, setUid] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.EZ_CASH);
    const [receiptFile, setReceiptFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);
    const [bankDetails, setBankDetails] = useState<BankDetails>(StorageService.getBankDetails());

    useEffect(() => {
        setPacks(StorageService.getPacks());
    }, []);

    const addToCart = (pack: Pack) => {
        setCart([...cart, pack]);
    };

    const removeFromCart = (indexToRemove: number) => {
        setCart(cart.filter((_, index) => index !== indexToRemove));
    };

    const cartTotal = cart.reduce((sum, item) => sum + item.price, 0);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (cart.length === 0 || !uid) return;
        
        if (uid.length < 5) {
            alert("Please enter a valid Free Fire UID");
            return;
        }

        setIsSubmitting(true);

        // Create a summary of items for the admin
        const itemSummary = cart.map(p => p.name).join(', ');

        setTimeout(() => {
            const newOrder: Order = {
                id: Math.random().toString(36).substr(2, 9),
                uid,
                packId: 'BATCH_ORDER', // Placeholder for bundle
                packName: `Bundle (${cart.length} Items)`, // Summary Title
                price: cartTotal,
                paymentMethod,
                receiptFileName: receiptFile ? receiptFile.name : 'No Receipt Uploaded',
                status: OrderStatus.PENDING,
                timestamp: Date.now(),
                customerNote: itemSummary // Store full list here for admin
            };

            StorageService.createOrder(newOrder);
            setIsSubmitting(false);
            setOrderSuccess(true);
            // Reset form
            setUid('');
            setReceiptFile(null);
            setCart([]);
        }, 1500);
    };

    if (orderSuccess) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="bg-slate-800 border border-green-500/30 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl shadow-green-900/20 relative overflow-hidden">
                    <div className="absolute inset-0 bg-green-500/5 blur-3xl"></div>
                    <div className="relative z-10">
                        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle2 className="w-10 h-10 text-green-400" />
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-2 brand-font">Order Sent!</h2>
                        <p className="text-slate-400 mb-6">Your diamonds are on the way. Check back soon!</p>
                        <button 
                            onClick={() => setOrderSuccess(false)}
                            className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg font-bold text-white hover:shadow-lg hover:shadow-green-500/25 transition-all"
                        >
                            Place Another Order
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const filteredPacks = packs.filter(p => p.type === filter);

    return (
        <div className="pb-20">
            {/* Hero Section */}
            <div className="relative bg-[#020617] py-12 mb-8 overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-64 bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none"></div>
                <div className="container mx-auto px-4 text-center relative z-10">
                    <h1 className="text-4xl md:text-6xl font-black text-white mb-4 tracking-tight drop-shadow-2xl">
                        LEVEL UP YOUR <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">GAME</span>
                    </h1>
                    <p className="text-slate-400 max-w-xl mx-auto text-lg mb-8">
                        The most trusted Top-Up store for Free Fire. Instant delivery, secure payments, and premium support.
                    </p>
                    
                    {/* Toggle Switch */}
                    <div className="flex justify-center mb-8">
                        <div className="bg-slate-800/80 p-1 rounded-xl flex gap-1 border border-slate-700 shadow-xl backdrop-blur-sm">
                            <button 
                                onClick={() => setFilter(PackType.DIAMOND)}
                                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all duration-300 ${filter === PackType.DIAMOND ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                            >
                                <Diamond size={18} /> Diamonds
                            </button>
                            <button 
                                onClick={() => setFilter(PackType.MEMBERSHIP)}
                                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all duration-300 ${filter === PackType.MEMBERSHIP ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                            >
                                <Crown size={18} /> Memberships
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Pack Grid */}
                <div className="lg:col-span-2">
                    <div className="flex items-center gap-2 mb-6">
                        <div className="w-1 h-6 bg-yellow-400 rounded-full"></div>
                        <h2 className="text-2xl font-bold text-white brand-font">Select Packages</h2>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {filteredPacks.map(pack => (
                            <PackCard 
                                key={pack.id} 
                                pack={pack} 
                                onAdd={addToCart}
                            />
                        ))}
                    </div>
                </div>

                {/* Right: Cart & Order Form (Sticky on Desktop) */}
                <div className="lg:col-span-1">
                    <div className="sticky top-24 bg-slate-800/80 backdrop-blur-md border border-slate-700 rounded-2xl p-6 shadow-xl">
                        <div className="flex items-center gap-2 mb-6">
                            <div className="w-1 h-6 bg-cyan-400 rounded-full"></div>
                            <h2 className="text-2xl font-bold text-white brand-font flex items-center gap-2">
                                <ShoppingCart className="w-6 h-6" /> Your Cart
                            </h2>
                        </div>

                        {cart.length > 0 ? (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Cart Items List */}
                                <div className="space-y-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin">
                                    {cart.map((item, index) => (
                                        <div key={index} className="flex justify-between items-center p-3 bg-slate-900/50 rounded-lg border border-slate-700/50 group hover:border-slate-600 transition-colors">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <img src={item.imageUrl} alt="" className="w-10 h-10 rounded object-cover flex-shrink-0" />
                                                <div className="min-w-0">
                                                    <h4 className="text-sm font-bold text-white truncate">{item.name}</h4>
                                                    <p className="text-xs text-yellow-400">LKR {item.price}</p>
                                                </div>
                                            </div>
                                            <button 
                                                type="button" 
                                                onClick={() => removeFromCart(index)}
                                                className="text-slate-500 hover:text-red-400 p-1.5 rounded-full hover:bg-slate-800 transition-colors"
                                                title="Remove Item"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                {/* Total Price */}
                                <div className="flex justify-between items-center py-4 border-t border-slate-700">
                                    <span className="text-slate-300 font-medium">Total Amount</span>
                                    <span className="text-2xl font-bold text-yellow-400 drop-shadow-sm">LKR {cartTotal}</span>
                                </div>

                                {/* UID Input */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Free Fire UID</label>
                                    <div className="relative">
                                        <input 
                                            type="text" 
                                            value={uid}
                                            onChange={(e) => setUid(e.target.value)}
                                            placeholder="Enter your Player ID"
                                            className="w-full bg-slate-900 border border-slate-700 rounded-lg py-3 px-4 text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all placeholder:text-slate-600"
                                            required
                                        />
                                        <div className="absolute right-3 top-3 text-slate-600">
                                            <Gamepad2 className="w-5 h-5" />
                                        </div>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">Make sure the ID is correct.</p>
                                </div>

                                {/* Payment Method */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Payment Method</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod(PaymentMethod.EZ_CASH)}
                                            className={`p-3 rounded-lg border text-sm font-bold flex flex-col items-center gap-2 transition-all ${paymentMethod === PaymentMethod.EZ_CASH ? 'bg-orange-600/20 border-orange-500 text-orange-400' : 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800'}`}
                                        >
                                            <Banknote className="w-6 h-6" />
                                            eZ Cash
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod(PaymentMethod.BANK_TRANSFER)}
                                            className={`p-3 rounded-lg border text-sm font-bold flex flex-col items-center gap-2 transition-all ${paymentMethod === PaymentMethod.BANK_TRANSFER ? 'bg-blue-600/20 border-blue-500 text-blue-400' : 'bg-slate-900 border-slate-700 text-slate-400 hover:bg-slate-800'}`}
                                        >
                                            <CreditCard className="w-6 h-6" />
                                            Bank Transfer
                                        </button>
                                    </div>
                                </div>

                                {/* Payment Details Box */}
                                <div className="bg-slate-900/80 p-4 rounded-lg border border-slate-700 text-sm">
                                    {paymentMethod === PaymentMethod.EZ_CASH ? (
                                        <div>
                                            <p className="text-slate-400 mb-1">Send Money to eZ Cash:</p>
                                            <p className="text-2xl font-black text-orange-500 tracking-wider">074 210 8088</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-1">
                                            <p className="text-slate-400">Bank Transfer Details:</p>
                                            <p className="font-bold text-white">{bankDetails.bankName}</p>
                                            <p className="text-slate-300">{bankDetails.accountNumber}</p>
                                            <p className="text-slate-300">{bankDetails.accountName}</p>
                                            <p className="text-slate-400 text-xs">{bankDetails.branch}</p>
                                        </div>
                                    )}
                                </div>

                                {/* Upload Receipt */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Upload Receipt Screenshot</label>
                                    <div className="relative border-2 border-dashed border-slate-700 rounded-lg p-6 text-center hover:border-cyan-500/50 hover:bg-slate-900/50 transition-all group">
                                        <input 
                                            type="file" 
                                            onChange={(e) => setReceiptFile(e.target.files ? e.target.files[0] : null)}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                            accept="image/*"
                                            required
                                        />
                                        <div className="flex flex-col items-center">
                                            {receiptFile ? (
                                                <>
                                                    <CheckCircle2 className="w-8 h-8 text-green-500 mb-2" />
                                                    <p className="text-sm text-green-400 font-medium truncate max-w-[200px]">{receiptFile.name}</p>
                                                </>
                                            ) : (
                                                <>
                                                    <Upload className="w-8 h-8 text-slate-500 group-hover:text-cyan-400 mb-2" />
                                                    <p className="text-sm text-slate-400">Click to upload receipt</p>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <button 
                                    type="submit" 
                                    disabled={isSubmitting || !receiptFile}
                                    className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg font-bold text-white uppercase tracking-wider text-lg shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? 'Processing...' : `Pay LKR ${cartTotal}`}
                                </button>
                            </form>
                        ) : (
                            <div className="text-center py-12 px-4 border-2 border-dashed border-slate-700 rounded-xl">
                                <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                                <h3 className="text-white font-bold text-lg mb-2">Your Cart is Empty</h3>
                                <p className="text-slate-400 text-sm">Select packs from the left to add them to your cart.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// 3. Admin Login
const AdminLogin: React.FC = () => {
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        // Updated Auth logic
        if (password === 'admin@sulthan') {
            localStorage.setItem('isAdmin', 'true');
            navigate('/admin/dashboard');
        } else {
            alert('Invalid Password');
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-slate-800 p-8 rounded-2xl border border-slate-700 shadow-2xl">
                <h2 className="text-2xl font-bold text-white mb-6 text-center brand-font">Admin Access</h2>
                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-slate-400 text-sm mb-2">Password</label>
                        <input 
                            type="password" 
                            className="w-full bg-slate-900 border border-slate-700 rounded p-3 text-white focus:border-cyan-500 outline-none"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                        />
                    </div>
                    <button className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-3 rounded font-bold transition-colors">
                        Login
                    </button>
                    <p className="text-center text-xs text-slate-500 mt-4">Hint: admin@sulthan</p>
                </form>
            </div>
        </div>
    );
};

// 4. Admin Dashboard
const AdminDashboard: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'orders' | 'packs' | 'memberships' | 'settings'>('orders');
    const [orders, setOrders] = useState<Order[]>([]);
    const [packs, setPacks] = useState<Pack[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingPack, setEditingPack] = useState<Pack | null>(null);
    const [isPackModalOpen, setIsPackModalOpen] = useState(false);
    
    // Bank Settings State
    const [bankDetails, setBankDetails] = useState<BankDetails>(StorageService.getBankDetails());
    const [isSavingBank, setIsSavingBank] = useState(false);

    useEffect(() => {
        if (!localStorage.getItem('isAdmin')) {
            navigate('/admin/login');
            return;
        }
        refreshData();
    }, [navigate]);

    const refreshData = () => {
        setOrders(StorageService.getOrders());
        setPacks(StorageService.getPacks());
    };

    const handleStatusUpdate = (orderId: string, status: OrderStatus) => {
        StorageService.updateOrderStatus(orderId, status);
        refreshData();
    };

    const handleDeletePack = (id: string) => {
        if(window.confirm('Delete this pack?')) {
            StorageService.deletePack(id);
            refreshData();
        }
    };

    const handleSavePack = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingPack) {
            StorageService.savePack(editingPack);
            setIsPackModalOpen(false);
            setEditingPack(null);
            refreshData();
        }
    };

    const handleSaveBank = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSavingBank(true);
        StorageService.saveBankDetails(bankDetails);
        setTimeout(() => setIsSavingBank(false), 500);
    };

    const openNewPackModal = (type: PackType) => {
        setEditingPack({
            id: Date.now().toString(),
            name: '',
            type: type,
            price: 0,
            amount: type === PackType.DIAMOND ? 0 : undefined,
            imageUrl: 'https://picsum.photos/300',
            description: ''
        });
        setIsPackModalOpen(true);
    };

    const filteredOrders = orders.filter(o => 
        o.uid.includes(searchTerm) || o.id.includes(searchTerm)
    );

    const diamondPacks = packs.filter(p => p.type === PackType.DIAMOND);
    const membershipPacks = packs.filter(p => p.type === PackType.MEMBERSHIP);

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row gap-6">
                {/* Sidebar */}
                <aside className="w-full md:w-64 flex-shrink-0">
                    <div className="bg-slate-800 rounded-xl p-4 sticky top-24 border border-slate-700">
                        <h3 className="text-slate-400 font-bold mb-4 px-2 uppercase text-xs tracking-wider">Dashboard</h3>
                        <nav className="space-y-2">
                            <button onClick={() => setActiveTab('orders')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'orders' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}>
                                <History size={20} /> Orders
                            </button>
                            <button onClick={() => setActiveTab('packs')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'packs' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}>
                                <Diamond size={20} /> Diamond Packs
                            </button>
                            <button onClick={() => setActiveTab('memberships')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'memberships' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}>
                                <Crown size={20} /> Memberships
                            </button>
                             <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${activeTab === 'settings' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}>
                                <Banknote size={20} /> Bank Settings
                            </button>
                        </nav>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1">
                    {activeTab === 'orders' && (
                        <div>
                            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                                <h2 className="text-2xl font-bold text-white brand-font">Order Management</h2>
                                <div className="relative">
                                    <input 
                                        type="text" 
                                        placeholder="Search UID or Order ID" 
                                        className="bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-white focus:outline-none focus:border-cyan-500"
                                        value={searchTerm}
                                        onChange={e => setSearchTerm(e.target.value)}
                                    />
                                    <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                                </div>
                            </div>
                            
                            <div className="space-y-4">
                                {filteredOrders.length === 0 && <p className="text-slate-500 text-center py-8">No orders found.</p>}
                                {filteredOrders.map(order => (
                                    <div key={order.id} className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex flex-col md:flex-row justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className={`px-2 py-0.5 rounded text-xs font-bold ${order.status === OrderStatus.COMPLETED ? 'bg-green-500/20 text-green-400' : order.status === OrderStatus.CANCELLED ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                                    {order.status}
                                                </span>
                                                <span className="text-slate-500 text-xs">#{order.id}</span>
                                                <span className="text-slate-500 text-xs">• {new Date(order.timestamp).toLocaleDateString()}</span>
                                            </div>
                                            <h4 className="text-white font-bold text-lg mb-1">{order.packName} <span className="text-cyan-400">({order.price} LKR)</span></h4>
                                            
                                            {/* Show included items if available (from cart bundle) */}
                                            {order.customerNote && (
                                                <div className="mb-2 p-2 bg-slate-900/50 rounded border border-slate-700/50">
                                                    <p className="text-xs text-slate-400 uppercase font-bold mb-1">Items to send:</p>
                                                    <p className="text-sm text-yellow-100">{order.customerNote}</p>
                                                </div>
                                            )}

                                            <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-sm text-slate-400">
                                                <p>UID: <span className="text-white font-mono">{order.uid}</span></p>
                                                <p>Method: <span className="text-white">{order.paymentMethod === PaymentMethod.EZ_CASH ? 'eZ Cash' : 'Bank Transfer'}</span></p>
                                                <p>Receipt: <span className="text-cyan-400 underline cursor-pointer hover:text-cyan-300">View File ({order.receiptFileName})</span></p>
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-2 justify-center min-w-[150px]">
                                            {order.status === OrderStatus.PENDING && (
                                                <>
                                                    <button onClick={() => handleStatusUpdate(order.id, OrderStatus.COMPLETED)} className="bg-green-600 hover:bg-green-500 text-white py-1.5 px-3 rounded text-sm font-bold transition-colors">Complete</button>
                                                    <button onClick={() => handleStatusUpdate(order.id, OrderStatus.CANCELLED)} className="bg-red-600 hover:bg-red-500 text-white py-1.5 px-3 rounded text-sm font-bold transition-colors">Cancel</button>
                                                </>
                                            )}
                                            {order.status !== OrderStatus.PENDING && (
                                                 <button onClick={() => handleStatusUpdate(order.id, OrderStatus.PENDING)} className="bg-slate-700 hover:bg-slate-600 text-white py-1.5 px-3 rounded text-sm transition-colors">Mark Pending</button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {(activeTab === 'packs' || activeTab === 'memberships') && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-white brand-font">
                                    Manage {activeTab === 'packs' ? 'Diamond Packs' : 'Memberships'}
                                </h2>
                                <button 
                                    onClick={() => openNewPackModal(activeTab === 'packs' ? PackType.DIAMOND : PackType.MEMBERSHIP)}
                                    className="bg-cyan-600 hover:bg-cyan-500 text-white py-2 px-4 rounded-lg font-bold flex items-center gap-2 transition-colors"
                                >
                                    <Plus size={18} /> Add New
                                </button>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {(activeTab === 'packs' ? diamondPacks : membershipPacks).map(pack => (
                                    <div key={pack.id} className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden group">
                                        <div className="relative h-48 bg-slate-900">
                                            <img src={pack.imageUrl} alt={pack.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                            <div className="absolute top-2 right-2 flex gap-2">
                                                <button 
                                                    onClick={() => { setEditingPack(pack); setIsPackModalOpen(true); }}
                                                    className="bg-blue-600 p-1.5 rounded text-white hover:bg-blue-500"
                                                    title="Edit Pack"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => handleDeletePack(pack.id)}
                                                    className="bg-red-600 p-1.5 rounded text-white hover:bg-red-500"
                                                    title="Delete Pack"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="p-4">
                                            <h4 className="text-white font-bold text-lg">{pack.name}</h4>
                                            <p className="text-yellow-400 font-bold">{pack.price} LKR</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'settings' && (
                         <div className="max-w-2xl">
                             <div className="flex items-center gap-2 mb-6">
                                <div className="w-1 h-6 bg-cyan-400 rounded-full"></div>
                                <h2 className="text-2xl font-bold text-white brand-font">Bank Transfer Settings</h2>
                            </div>
                            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
                                <form onSubmit={handleSaveBank} className="space-y-4">
                                    <div>
                                        <label className="block text-slate-400 text-sm mb-1">Bank Name</label>
                                        <input type="text" value={bankDetails.bankName} onChange={e => setBankDetails({...bankDetails, bankName: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-slate-400 text-sm mb-1">Account Number</label>
                                        <input type="text" value={bankDetails.accountNumber} onChange={e => setBankDetails({...bankDetails, accountNumber: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white font-mono" />
                                    </div>
                                    <div>
                                        <label className="block text-slate-400 text-sm mb-1">Account Name</label>
                                        <input type="text" value={bankDetails.accountName} onChange={e => setBankDetails({...bankDetails, accountName: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-slate-400 text-sm mb-1">Branch</label>
                                        <input type="text" value={bankDetails.branch} onChange={e => setBankDetails({...bankDetails, branch: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white" />
                                    </div>
                                    <button className="bg-cyan-600 hover:bg-cyan-500 text-white py-2 px-6 rounded font-bold flex items-center gap-2 transition-all">
                                        <Save size={18} /> {isSavingBank ? 'Saved!' : 'Save Details'}
                                    </button>
                                </form>
                            </div>
                         </div>
                    )}
                </main>
            </div>

            {/* Edit/Add Pack Modal */}
            {isPackModalOpen && editingPack && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-slate-800 border border-slate-600 rounded-xl w-full max-w-lg p-6 relative shadow-2xl">
                        <button 
                            onClick={() => setIsPackModalOpen(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white"
                        >
                            <X size={24} />
                        </button>
                        <h3 className="text-xl font-bold text-white mb-6 brand-font">
                            {editingPack.id ? 'Edit Package' : 'New Package'}
                        </h3>
                        <form onSubmit={handleSavePack} className="space-y-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Package Name</label>
                                <input 
                                    type="text" 
                                    required
                                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white"
                                    value={editingPack.name}
                                    onChange={e => setEditingPack({...editingPack, name: e.target.value})}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-slate-400 text-sm mb-1">Price (LKR)</label>
                                    <input 
                                        type="number" 
                                        required
                                        className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white"
                                        value={editingPack.price}
                                        onChange={e => setEditingPack({...editingPack, price: Number(e.target.value)})}
                                    />
                                </div>
                                {editingPack.type === PackType.DIAMOND && (
                                    <div>
                                        <label className="block text-slate-400 text-sm mb-1">Diamond Amount</label>
                                        <input 
                                            type="number" 
                                            className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white"
                                            value={editingPack.amount}
                                            onChange={e => setEditingPack({...editingPack, amount: Number(e.target.value)})}
                                        />
                                    </div>
                                )}
                            </div>
                            <div>
                                <label className="block text-slate-400 text-sm mb-1">Image URL</label>
                                <input 
                                    type="text" 
                                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white"
                                    value={editingPack.imageUrl}
                                    onChange={e => setEditingPack({...editingPack, imageUrl: e.target.value})}
                                    placeholder="https://..."
                                />
                            </div>
                            {editingPack.type === PackType.MEMBERSHIP && (
                                <div>
                                    <label className="block text-slate-400 text-sm mb-1">Description</label>
                                    <textarea 
                                        className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white"
                                        value={editingPack.description}
                                        onChange={e => setEditingPack({...editingPack, description: e.target.value})}
                                    />
                                </div>
                            )}
                            <button type="submit" className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold py-3 rounded-lg hover:shadow-lg hover:shadow-cyan-500/20 transition-all">
                                Save Package
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

// 5. Main App Component with Routing and Layout
const App: React.FC = () => {
    return (
        <Router>
            <div className="min-h-screen bg-[#020617] text-slate-200 font-sans selection:bg-cyan-500/30 selection:text-cyan-100 flex flex-col">
                <Header />
                <Routes>
                    <Route path="/" element={<CustomerHome />} />
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
                
                {/* Footer */}
                <footer className="bg-slate-900 border-t border-slate-800 py-8 mt-auto">
                    <div className="container mx-auto px-4 text-center">
                        <h4 className="text-xl font-bold text-white mb-2 brand-font">SULTHAN FF</h4>
                        <p className="text-slate-500 text-sm">
                            <Link to="/admin/login" className="hover:text-slate-400 transition-colors cursor-default">©</Link> 2024 Sulthan FF Top Up Store. All Rights Reserved.
                        </p>
                        <div className="flex justify-center gap-4 mt-4">
                            <span className="text-xs text-slate-600">Secure Payments</span>
                            <span className="text-xs text-slate-600">Fast Delivery</span>
                            <span className="text-xs text-slate-600">24/7 Support</span>
                        </div>
                    </div>
                </footer>
            </div>
        </Router>
    );
};

export default App;
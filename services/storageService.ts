import { Pack, Order, PackType, OrderStatus, PaymentMethod, BankDetails } from '../types';

const PACKS_KEY = 'sulthan_ff_packs';
const ORDERS_KEY = 'sulthan_ff_orders';
const BANK_KEY = 'sulthan_ff_bank';

const DEFAULT_PACKS: Pack[] = [
    {
        id: 'd1',
        name: '100 Diamonds',
        type: PackType.DIAMOND,
        price: 350,
        amount: 100,
        imageUrl: 'https://picsum.photos/id/1/300/300'
    },
    {
        id: 'd2',
        name: '310 Diamonds',
        type: PackType.DIAMOND,
        price: 950,
        amount: 310,
        imageUrl: 'https://picsum.photos/id/2/300/300'
    },
    {
        id: 'd3',
        name: '520 Diamonds',
        type: PackType.DIAMOND,
        price: 1500,
        amount: 520,
        imageUrl: 'https://picsum.photos/id/3/300/300'
    },
    {
        id: 'm1',
        name: 'Weekly Membership',
        type: PackType.MEMBERSHIP,
        price: 800,
        imageUrl: 'https://picsum.photos/id/4/300/300',
        description: 'Get diamonds daily for 7 days'
    },
    {
        id: 'm2',
        name: 'Monthly Membership',
        type: PackType.MEMBERSHIP,
        price: 3000,
        imageUrl: 'https://picsum.photos/id/5/300/300',
        description: 'Get diamonds daily for 30 days + instant reward'
    }
];

const DEFAULT_BANK: BankDetails = {
    bankName: 'Commercial Bank',
    accountNumber: '123-456-7890',
    accountName: 'Sulthan FF Holdings',
    branch: 'Colombo Main'
};

export const StorageService = {
    getPacks: (): Pack[] => {
        const stored = localStorage.getItem(PACKS_KEY);
        if (!stored) {
            localStorage.setItem(PACKS_KEY, JSON.stringify(DEFAULT_PACKS));
            return DEFAULT_PACKS;
        }
        return JSON.parse(stored);
    },

    savePack: (pack: Pack) => {
        const packs = StorageService.getPacks();
        const existingIndex = packs.findIndex(p => p.id === pack.id);
        if (existingIndex >= 0) {
            packs[existingIndex] = pack;
        } else {
            packs.push(pack);
        }
        localStorage.setItem(PACKS_KEY, JSON.stringify(packs));
    },

    deletePack: (id: string) => {
        const packs = StorageService.getPacks().filter(p => p.id !== id);
        localStorage.setItem(PACKS_KEY, JSON.stringify(packs));
    },

    getOrders: (): Order[] => {
        const stored = localStorage.getItem(ORDERS_KEY);
        return stored ? JSON.parse(stored) : [];
    },

    createOrder: (order: Order) => {
        const orders = StorageService.getOrders();
        orders.unshift(order); // Add to top
        localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    },

    updateOrderStatus: (id: string, status: OrderStatus) => {
        const orders = StorageService.getOrders();
        const orderIndex = orders.findIndex(o => o.id === id);
        if (orderIndex >= 0) {
            orders[orderIndex].status = status;
            localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
        }
    },

    getBankDetails: (): BankDetails => {
        const stored = localStorage.getItem(BANK_KEY);
        if (!stored) return DEFAULT_BANK;
        return JSON.parse(stored);
    },

    saveBankDetails: (details: BankDetails) => {
        localStorage.setItem(BANK_KEY, JSON.stringify(details));
    }
};
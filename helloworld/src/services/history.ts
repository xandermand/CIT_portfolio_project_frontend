
export interface HistoryItem {
    id: string;
    type: 'movie' | 'person';
    title: string;
    poster?: string | null;
}

const HISTORY_KEY = 'viewHistory';

export function getHistory(): HistoryItem[] {
    try {
        const history = localStorage.getItem(HISTORY_KEY);
        return history ? JSON.parse(history) : [];
    } catch {
        return [];
    }
}

export function recordVisit(item: HistoryItem) {
    const history = getHistory();

    const updatedHistory = history.filter(
        previous => !(previous.id === item.id && previous.type === item.type)
    );
    updatedHistory.unshift(item);

    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory.slice(0, 20)));
}

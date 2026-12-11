    //Function for creating date strings that the date picker accepts
export function formatDate(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

export function randomStay(minDays: number, maxDays: number, nights: number): { checkin: string; checkout: string } {
    const daysAhead = Math.floor(Math.random() * (maxDays - minDays + 1)) + minDays;
    const checkinDate = new Date();
    checkinDate.setDate(checkinDate.getDate() + daysAhead);
    const checkoutDate = new Date(checkinDate);
    checkoutDate.setDate(checkoutDate.getDate() + nights);
    const checkinText = formatDate(checkinDate);
    const checkoutText = formatDate(checkoutDate);
    return { checkin: checkinText, checkout: checkoutText};
}
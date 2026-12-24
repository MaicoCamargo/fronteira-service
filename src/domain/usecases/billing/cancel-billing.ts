export interface CancelBilling {
    cancel: (code: string) => Promise<void>;
}

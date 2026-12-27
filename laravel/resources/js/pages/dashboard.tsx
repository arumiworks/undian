import { Head } from '@inertiajs/react';
import { dashboard } from '@/routes';

export default function Dashboard() {
    return (
        <>
            <Head title="Beranda" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div>
                    <h1 className="text-xl font-medium">Beranda</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Kerangka rewrite sudah jalan. Modul acara, peserta, dan
                        undian dikerjakan berikutnya.
                    </p>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Beranda',
            href: dashboard(),
        },
    ],
};

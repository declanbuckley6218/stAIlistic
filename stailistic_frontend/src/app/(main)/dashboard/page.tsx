import WardrobePageColumn from "./_components/WardrobePageColumn";
import OutfitterPageColumn from "./_components/OutfitterPageColumn";

export default function DashboardHome() {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-slate-50 font-sans text-slate-800">
      {/* Main dashboard */}
      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 xl:overflow-hidden">
        <div className="mx-auto flex min-h-full max-w-[1600px] flex-col gap-5 xl:h-full">
          {/* Dashboard heading */}
          <div className="hidden lg:block" />
        <div className="text-center">
          <h1 className="text-stailistic-text text-3xl font-bold">Dashboard</h1>
          <p className="mt-1 text-gray-500">
            Manage your wardrobe and put together outfits.
          </p>
        </div>

          {/* Dashboard columns */}
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 xl:grid-cols-2">
            <section className="h-[70vh] min-h-[34rem] min-w-0 xl:h-full">
              <WardrobePageColumn />
            </section>

            <section className="h-[70vh] min-h-[34rem] min-w-0 xl:h-full">
              <OutfitterPageColumn />
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

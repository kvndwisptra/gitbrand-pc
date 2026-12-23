import {
  Laptop,
  Cpu,
  CircuitBoard,
  Gpu,
  MemoryStick,
  HardDrive,
  PlugZap,
  PcCase,
  Package,
  ArrowRight,
} from "lucide-react";

const categoryIcons = {
  laptop: Laptop,
  processor: Cpu,
  motherboard: CircuitBoard,
  vga: Gpu,
  ram: MemoryStick,
  storage: HardDrive,
  psu: PlugZap,
  casing: PcCase,
};

export default function CategoryList({
  categories,
  selectedCategory,
  onSelect,
}) {
  return (
    <section className="mt-8 rounded-2xl border border-[#262626] bg-[#121212] p-5 md:p-8">
      {/* Category Header */}

      <div className="mb-7 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-6 w-1 rounded-full bg-[#18C425]" />

          <h2 className="text-lg font-bold tracking-tight text-white md:text-xl">
            Kategori Produk
          </h2>
        </div>

        <button
          type="button"
          onClick={() => onSelect("")}
          className="flex items-center gap-1 text-xs font-semibold text-[#18C425] hover:text-[#49E954] md:gap-2 md:text-sm"
        >
          Semua Produk

          <ArrowRight size={16} />
        </button>
      </div>

      {/* Category Grid */}

      <div className="grid grid-cols-4 gap-x-2 gap-y-7 md:grid-cols-8 md:gap-5">
        {categories.map((category) => {
          const Icon =
            categoryIcons[category.slug] || Package;

          const isActive =
            selectedCategory === category.id;

          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={isActive}
              onClick={() =>
                onSelect(
                  isActive ? "" : category.id
                )
              }
              className="group flex min-w-0 flex-col items-center gap-3"
            >
              {/* Category Icon */}

              <div
                className={`relative flex h-14 w-14 items-center justify-center rounded-2xl text-white transition-all duration-300 md:h-[72px] md:w-[72px] ${
                  isActive
                    ? "bg-[#13A51E] shadow-[0_0_25px_rgba(24,196,37,0.45)] ring-2 ring-[#18C425] ring-offset-4 ring-offset-[#121212]"
                    : "bg-[#18C425] group-hover:-translate-y-1.5 group-hover:bg-[#13A51E] group-hover:shadow-[0_0_25px_rgba(24,196,37,0.40)]"
                }`}
              >
                <Icon
                  size={30}
                  strokeWidth={1.9}
                  className="transition-transform duration-300 group-hover:scale-110"
                />
              </div>

              {/* Category Name */}

              <span
                className={`text-center text-[10px] font-medium transition-colors duration-200 sm:text-xs md:text-sm ${
                  isActive
                    ? "text-[#18C425]"
                    : "text-gray-200 group-hover:text-[#18C425]"
                }`}
              >
                {category.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
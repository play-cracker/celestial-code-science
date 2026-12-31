const stats = [
  { value: '10,000+', label: 'Readings delivered' },
  { value: '4.9 / 5', label: 'Average rating' },
  { value: '50+', label: 'Expert astrologers' },
  { value: '13', label: 'Languages spoken' },
];

const StatsBand = () => {
  return (
    <section className="py-12 relative z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="luxe-panel rounded-3xl px-6 py-10 md:py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat) => (
              <div key={stat.label}>
                <div className="text-3xl md:text-4xl font-display gradient-text mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground font-sans">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default StatsBand;

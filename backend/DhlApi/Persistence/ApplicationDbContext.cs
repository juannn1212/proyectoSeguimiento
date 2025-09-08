using DhlApi.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DhlApi.Persistence;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }

    public DbSet<RateQuote> RateQuotes => Set<RateQuote>();
    public DbSet<Shipment> Shipments => Set<Shipment>();
    public DbSet<TrackingEvent> TrackingEvents => Set<TrackingEvent>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Shipment>()
            .HasOne(s => s.RateQuote)
            .WithMany()
            .HasForeignKey(s => s.RateQuoteId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<TrackingEvent>()
            .HasOne(t => t.Shipment)
            .WithMany()
            .HasForeignKey(t => t.ShipmentId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}





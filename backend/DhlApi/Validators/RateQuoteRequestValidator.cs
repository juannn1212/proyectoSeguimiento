using DhlApi.Contracts;
using FluentValidation;

namespace DhlApi.Validators;

public class RateQuoteRequestValidator : AbstractValidator<RateQuoteRequest>
{
    public RateQuoteRequestValidator()
    {
        RuleFor(x => x.OriginCountry)
            .NotEmpty()
            .Length(2, 3)
            .WithMessage("Código de país de origen debe tener 2-3 caracteres");

        RuleFor(x => x.OriginPostalCode)
            .NotEmpty()
            .MaximumLength(10)
            .WithMessage("Código postal de origen requerido");

        RuleFor(x => x.DestinationCountry)
            .NotEmpty()
            .Length(2, 3)
            .WithMessage("Código de país de destino debe tener 2-3 caracteres");

        RuleFor(x => x.DestinationPostalCode)
            .NotEmpty()
            .MaximumLength(10)
            .WithMessage("Código postal de destino requerido");

        RuleFor(x => x.WeightKg)
            .GreaterThan(0)
            .LessThanOrEqualTo(70)
            .WithMessage("Peso debe estar entre 0.1 y 70 kg");

        RuleFor(x => x.LengthCm)
            .GreaterThan(0)
            .LessThanOrEqualTo(120)
            .WithMessage("Largo debe estar entre 1 y 120 cm");

        RuleFor(x => x.WidthCm)
            .GreaterThan(0)
            .LessThanOrEqualTo(80)
            .WithMessage("Ancho debe estar entre 1 y 80 cm");

        RuleFor(x => x.HeightCm)
            .GreaterThan(0)
            .LessThanOrEqualTo(80)
            .WithMessage("Alto debe estar entre 1 y 80 cm");
    }
}

public class CreateShipmentRequestValidator : AbstractValidator<CreateShipmentRequest>
{
    public CreateShipmentRequestValidator()
    {
        RuleFor(x => x)
            .Must(x => x.RateQuoteId.HasValue || x.Details != null)
            .WithMessage("Debe proporcionar RateQuoteId o Details");

        When(x => x.Details != null, () =>
        {
            RuleFor(x => x.Details).SetValidator(new RateQuoteRequestValidator()!);
        });
    }
}

#include "WarmRun.h"
#include "Camera/CameraComponent.h"
#include "Components/CapsuleComponent.h"
#include "Components/InputComponent.h"
#include "Dom/JsonObject.h"
#include "Engine/World.h"
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/PlayerController.h"
#include "Misc/CommandLine.h"
#include "Misc/FileHelper.h"
#include "Misc/Paths.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonSerializer.h"
#include "UnrealClient.h"
#include "InputKeyEventArgs.h"

AKonturMode::AKonturMode()
{
    DefaultPawnClass = AKonturCourier::StaticClass();
    HUDClass = AKonturHUD::StaticClass();
}

AKonturCourier::AKonturCourier()
{
    PrimaryActorTick.bCanEverTick = true;
    GetCapsuleComponent()->InitCapsuleSize(34, 88);
    UCameraComponent* Camera = CreateDefaultSubobject<UCameraComponent>(TEXT("Eyes"));
    Camera->SetupAttachment(GetCapsuleComponent());
    Camera->SetRelativeLocation(FVector(0, 0, 75));
    Camera->bUsePawnControlRotation = true;
    Camera->FieldOfView = 82;
    bUseControllerRotationYaw = true;
    GetCharacterMovement()->MaxWalkSpeed = 320;
    GetCharacterMovement()->MaxAcceleration = 1550;
    GetCharacterMovement()->BrakingDecelerationWalking = 1900;
}

bool AKonturCourier::LoadRoute()
{
    FString Raw;
    if (!FFileHelper::LoadFileToString(Raw, *(FPaths::ProjectContentDir() / TEXT("Data/Kanalnaya.json"))))
        return false;
    TSharedPtr<FJsonObject> Data;
    if (!FJsonSerializer::Deserialize(TJsonReaderFactory<>::Create(Raw), Data) || !Data.IsValid())
        return false;
    RouteTitle = Data->GetStringField(TEXT("title"));
    Range = Data->GetNumberField(TEXT("range"));
    HeatTime = Data->GetNumberField(TEXT("seconds"));
    BasePay = Data->GetIntegerField(TEXT("pay"));
    Bonus = Data->GetIntegerField(TEXT("bonus"));
    StartMinute = Data->GetIntegerField(TEXT("start"));
    for (const auto& Value : Data->GetArrayField(TEXT("tasks")))
    {
        const auto& Item = Value->AsObject();
        const auto& XY = Item->GetArrayField(TEXT("xy"));
        if (XY.Num() != 2) return false;
        Stops.Add(FDeliveryStop{Item->GetStringField(TEXT("label")), Item->GetStringField(TEXT("action")),
            FVector(XY[0]->AsNumber(), XY[1]->AsNumber(), 145)});
    }
    return Stops.Num() == 3 && Range > 0 && HeatTime > 0;
}

void AKonturCourier::BeginPlay()
{
    Super::BeginPlay();
    Started = GetWorld()->GetTimeSeconds();
    if (!LoadRoute())
    {
        Stops.Reset();
        UE_LOG(LogTemp, Error, TEXT("K77: invalid Data/Kanalnaya.json"));
        return;
    }
    UE_LOG(LogTemp, Display, TEXT("K77: loaded %d delivery points"), Stops.Num());
#if !UE_BUILD_SHIPPING
    bCheckRoute = FParse::Param(FCommandLine::Get(), TEXT("K77RouteTest"));
#endif
}

void AKonturCourier::SetupPlayerInputComponent(UInputComponent* Keys)
{
    Super::SetupPlayerInputComponent(Keys);
    Keys->BindAxis("Forward", this, &AKonturCourier::Forward);
    Keys->BindAxis("Right", this, &AKonturCourier::Right);
    Keys->BindAxis("Turn", this, &AKonturCourier::Turn);
    Keys->BindAxis("Look", this, &AKonturCourier::Look);
    Keys->BindAction("Sprint", IE_Pressed, this, &AKonturCourier::Run);
    Keys->BindAction("Sprint", IE_Released, this, &AKonturCourier::Walk);
    Keys->BindAction("Interact", IE_Pressed, this, &AKonturCourier::Use);
    Keys->BindAction("RestartRoute", IE_Pressed, this, &AKonturCourier::Repeat);
}

void AKonturCourier::Forward(float Amount) { AddMovementInput(GetActorForwardVector(), Amount); }
void AKonturCourier::Right(float Amount) { AddMovementInput(GetActorRightVector(), Amount); }
void AKonturCourier::Turn(float Amount) { AddControllerYawInput(Amount * .55f); }
void AKonturCourier::Look(float Amount) { AddControllerPitchInput(Amount * .55f); }
void AKonturCourier::Run() { GetCharacterMovement()->MaxWalkSpeed = 560; }
void AKonturCourier::Walk() { GetCharacterMovement()->MaxWalkSpeed = 320; }

float AKonturCourier::SecondsLeft() const
{
    return FMath::Max(0.f, HeatTime - (GetWorld()->GetTimeSeconds() - PickedUp));
}

bool AKonturCourier::AtStop() const
{
    return Stops.IsValidIndex(Step) && FVector::Dist2D(GetActorLocation(), Stops[Step].Position) <= Range;
}

void AKonturCourier::Use()
{
    if (!AtStop()) return;
    const float Now = GetWorld()->GetTimeSeconds();
    if (Step == 0) PickedUp = Now;
    ++Step;
    HintUntil = Now + 2.f;
    if (Step == Stops.Num()) Earned = BasePay + (SecondsLeft() > 0.f ? Bonus : 0);
    UE_LOG(LogTemp, Display, TEXT("K77: step %d, reward %d"), Step, Earned);
}

void AKonturCourier::Repeat()
{
    if (Step != Stops.Num()) return;
    Step = Earned = 0;
    Started = GetWorld()->GetTimeSeconds();
    HintUntil = 0;
}

void AKonturCourier::Tick(float Delta)
{
    Super::Tick(Delta);
    // The street is a small playable block. Recover at the school if the player leaves it.
    const FVector P = GetActorLocation();
    if (P.Z < -120 || P.X < -540 || P.X > 3160 || FMath::Abs(P.Y) > 3090)
    {
        SetActorLocation(FVector(210,0,100), false, nullptr, ETeleportType::TeleportPhysics);
        GetCharacterMovement()->StopMovementImmediately();
    }
    if (bCheckRoute) CheckRoute();
}

// Developer smoke test uses the actual movement component and interactions, including collision.
void AKonturCourier::CheckRoute()
{
    const float Age = GetWorld()->GetTimeSeconds() - Started;
    if (Age > 65.f || (Earned && Age > HintUntil-Started+1))
    {
        const bool bOK = Earned == BasePay + Bonus;
        UE_LOG(LogTemp, Display, TEXT("K77 route test: %s"), bOK ? TEXT("PASS") : TEXT("FAIL"));
        FPlatformMisc::RequestExitWithStatus(false, bOK ? 0 : 1);
        return;
    }
    auto* PC = Cast<APlayerController>(Controller);
    if (Age < 3.f || !PC) return;
    if (!bTookPostcard)
    {
        if (PC->GetHUD()) PC->GetHUD()->bShowHUD = false;
        FScreenshotRequest::RequestScreenshot(TEXT("Kanalnaya_card.png"), false, false);
        bTookPostcard = true;
        return;
    }
    if (Age < 4.f) return;
    if (PC->GetHUD()) PC->GetHUD()->bShowHUD = true;
    if (LastCapture != Step)
    {
        FScreenshotRequest::RequestScreenshot(FString::Printf(TEXT("Kanalnaya_%d.png"), Step), true, false);
        LastCapture = Step;
    }
    if (Age < 6.f || Earned || GetWorld()->GetTimeSeconds() < HintUntil) return;
    if (AtStop())
    {
        PC->InputKey(FInputKeyEventArgs::CreateSimulated(EKeys::W, IE_Released, 0));
        bWalkingTest = false;
        PC->InputKey(FInputKeyEventArgs::CreateSimulated(EKeys::E, IE_Pressed, 1));
        PC->InputKey(FInputKeyEventArgs::CreateSimulated(EKeys::E, IE_Released, 0));
        return;
    }
    FVector Dir = (Stops[Step].Position - GetActorLocation()).GetSafeNormal2D();
    Controller->SetControlRotation(Dir.Rotation());
    if (!bWalkingTest)
    {
        PC->InputKey(FInputKeyEventArgs::CreateSimulated(EKeys::W, IE_Pressed, 1));
        bWalkingTest = true;
    }
}

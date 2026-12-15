#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "WarmRun.generated.h"

struct FDeliveryStop
{
    FString Label;
    FString Action;
    FVector Position;
};

UCLASS()
class AKonturMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    AKonturMode();
};

UCLASS()
class AKonturCourier : public ACharacter
{
    GENERATED_BODY()
public:
    AKonturCourier();
    void BeginPlay() override;
    void Tick(float Delta) override;
    void SetupPlayerInputComponent(UInputComponent* Keys) override;

    TArray<FDeliveryStop> Stops;
    FString RouteTitle;
    int32 Step = 0;
    int32 BasePay = 0;
    int32 Bonus = 0;
    int32 Earned = 0;
    int32 StartMinute = 0;
    float Range = 0;
    float HeatTime = 0;
    float PickedUp = 0;
    float Started = 0;
    float HintUntil = 0;
    float SecondsLeft() const;
    bool AtStop() const;

private:
    void Forward(float Amount);
    void Right(float Amount);
    void Turn(float Amount);
    void Look(float Amount);
    void Run();
    void Walk();
    void Use();
    void Repeat();
    bool LoadRoute();
    void CheckRoute();
    bool bCheckRoute = false;
    bool bWalkingTest = false;
    bool bTookPostcard = false;
    int32 LastCapture = INDEX_NONE;
};

UCLASS()
class AKonturHUD : public AHUD
{
    GENERATED_BODY()
public:
    void DrawHUD() override;
};

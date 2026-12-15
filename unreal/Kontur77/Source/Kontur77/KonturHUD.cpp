#include "WarmRun.h"
#include "Engine/Canvas.h"
#include "Engine/Engine.h"
#include "Engine/World.h"
#include "GameFramework/PlayerController.h"

void AKonturHUD::DrawHUD()
{
    Super::DrawHUD();
    auto* Courier = Cast<AKonturCourier>(GetOwningPawn());
    if (!Courier || !Canvas || !GEngine || !PlayerOwner) return;
    const float Scale = FMath::Min(Canvas->SizeX/1280.f, Canvas->SizeY/720.f);
    if (Scale <= 0) return;
    const float W = Canvas->SizeX/Scale, H = Canvas->SizeY/Scale;
    const FLinearColor Panel(.009f,.019f,.037f,.91f), Amber(1,.49f,.13f), Blue(.47f,.76f,.89f);
    const FLinearColor White(.97f,.95f,.91f), Mint(.27f,.91f,.7f);
    auto Box = [&](float X, float Y, float Width, float Height, FLinearColor Color)
    {
        DrawRect(Color, X*Scale, Y*Scale, Width*Scale, Height*Scale);
    };
    auto Text = [&](const FString& Value, float X, float Y, float Height, FLinearColor Color,
                    float Width=0, bool Center=false)
    {
        UFont* Font = Height>21 ? GEngine->GetLargeFont() : GEngine->GetMediumFont();
        float TW,TH;
        GetTextSize(Value,TW,TH,Font,1.f);
        float Size = Height/FMath::Max(TH,1.f);
        if (Width>0 && TW*Size>Width) Size=Width/TW;
        DrawText(Value,Color,FMath::RoundToFloat((X-(Center ? .5f*TW*Size : 0))*Scale),
                 FMath::RoundToFloat(Y*Scale),Font,Size*Scale);
    };
    if (Courier->Stops.IsEmpty())
    {
        Text(TEXT("Не удалось открыть маршрут Канальной"),W/2,H/2,24,White,500,true);
        return;
    }
    const float Now = GetWorld()->GetTimeSeconds();
    const int32 Step = Courier->Step;
    const bool Done = Step == Courier->Stops.Num();
    const bool Carrying = Step>0 && !Done;
    const int32 Time = Courier->StartMinute + FMath::FloorToInt((Now-Courier->Started)*.5f);
    Box(W-219,28,191,50,Panel);
    Text(TEXT("КАНАЛЬСК"),W-201,43,18,Blue,92);
    Text(FString::Printf(TEXT("%02d:%02d"),Time/60%24,Time%60),W-101,40,23,White,60);

    if (Done)
    {
        Box(W/2-233,H-184,466,150,Panel);
        Box(W/2-233,H-184,466,4,Mint);
        Text(TEXT("ЗАКАЗ ДОСТАВЛЕН"),W/2,H-164,20,Mint,420,true);
        Text(FString::Printf(TEXT("+%d руб."),Courier->Earned),W/2,H-140,38,White,420,true);
        Text(Courier->Earned>Courier->BasePay ? TEXT("Кофе горячий. Премия включена.") : TEXT("Кофе остыл. Заказ оплачен."),
             W/2,H-98,20,White,422,true);
        Text(TEXT("R   /   Повторить рейс"),W/2,H-66,18,Blue,420,true);
        return;
    }

    const FDeliveryStop& Goal = Courier->Stops[Step];
    const FVector Offset = Goal.Position-Courier->GetActorLocation();
    const float Distance = Offset.Size2D()*.01f;
    Box(28,28,357,Carrying?159:135,Panel);
    Box(28,28,4,Carrying?159:135,Amber);
    Text(FString::Printf(TEXT("КОНТУР  77     /     %s"),*Courier->RouteTitle.ToUpper()),49,44,17,Amber,310);
    Text(Goal.Action,49,69,28,White,310);
    Text(FString::Printf(TEXT("%s   ·   %.0f м"),*Goal.Label,Distance),49,103,20,Blue,295);
    for (int32 I=0;I<3;I++) Box(49+I*106,138,99,4,I<Step?Mint:I==Step?Amber:FLinearColor(.13f,.22f,.29f));
    if (Carrying)
    {
        const float Seconds = Courier->SecondsLeft();
        Text(Seconds>0 ? FString::Printf(TEXT("Горячий кофе   ·   %d с до потери премии"),FMath::CeilToInt(Seconds))
                         : TEXT("Кофе остыл   ·   базовая оплата"),49,151,18,Seconds>0?Amber:Blue,311);
    }

    if (Courier->AtStop())
    {
        Box(W/2-183,H-136,366,58,Panel);
        Box(W/2-170,H-124,36,34,Amber);
        Text(TEXT("E"),W/2-152,H-119,23,Panel,30,true);
        Text(Goal.Action,W/2-118,H-119,22,White,279);
    }
    else
    {
        FVector2D Pixel;
        const bool InView = PlayerOwner->ProjectWorldLocationToScreen(Goal.Position+FVector(0,0,365),Pixel,true);
        if (InView) Pixel.Y = FMath::Max(Pixel.Y, 211.0*Scale);
        const bool Left = FVector::DotProduct(Offset,Courier->GetActorRightVector())<0;
        const bool Visible = InView && Pixel.X>80*Scale && Pixel.X<(W-80)*Scale && Pixel.Y>185*Scale && Pixel.Y<(H-90)*Scale;
        const float X = Visible ? Pixel.X/Scale : (Left?72:W-72);
        const float Y = Visible ? Pixel.Y/Scale : H*.51f;
        Box(X-45,Y-50,90,55,Panel);
        Text(FString::Printf(TEXT("%.0f м"),Distance),X,Y-44,20,White,80,true);
        const float DX = Visible ? 0 : (Left?-1:1);
        const float DY = Visible ? 1 : 0;
        for (int Side : {-1,1})
            DrawLine(X*Scale,Y*Scale,(X-11*DX+Side*10*DY)*Scale,(Y-11*DY+Side*10*DX)*Scale,Amber,4*Scale);
    }
    Box(W/2-265,H-61,530,39,Panel);
    Text(TEXT("WASD   Ходьба      /      Shift   Бег      /      Мышь   Обзор      /      E   Действие"),
         W/2,H-51,18,White,494,true);
}

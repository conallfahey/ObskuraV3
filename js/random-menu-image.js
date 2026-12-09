// Script to randomly select an image from img/photo folder for the multi-menu background

document.addEventListener('DOMContentLoaded', function() {
    // Array of image paths in the img/photo folder
    const photoImages = [
        'img/photo/AnnaMorganBoilerRoom.jpg',
        'img/photo/AnnaMorgan_BoilerRoom.jpg',
        'img/photo/BenBohmer_SaltShed.jpg',
        'img/photo/Bicep_CRSSD.jpg',
        'img/photo/BobMosesElectricForest.jpg',
        // 'img/photo/ChanceTheRapperBW.jpg', // Excluded studio portrait
        'img/photo/ChaseStatus_AragonTheater.jpg',
        'img/photo/ClaudeVonstrokeChicago.jpg',
        'img/photo/DEADSHED_SaltShed.jpg',
        'img/photo/DailyBread_Radius.jpg',
        'img/photo/Daya_PrideInThePark.jpg',
        'img/photo/DenzelCurry_RivieraTheater.jpg',
        'img/photo/ElderBrook_SaltShed(2).jpg',
        'img/photo/ElderBrook_SaltShed.jpg',
        // 'img/photo/FlyNari.jpg', // Excluded studio portrait
        'img/photo/LSZEE-Night2-3.jpg',
        'img/photo/LSZEE_SaltShed.jpg',
        'img/photo/LTC.jpg',
        'img/photo/LYNY-1.jpg',
        // 'img/photo/M.E.H..jpg', // Excluded studio portrait
        // 'img/photo/Mamitas_WindyCitySmokeout.jpg', // Excluded Mamitas photos
        // 'img/photo/Mamitas_WindyCitySmokeout2.jpg', // Excluded Mamitas photos
        'img/photo/MoodyGoodRadius-17.jpg',
        'img/photo/MoodyGood_ElectricForest.jpg',
        'img/photo/NyeAragon.jpg',
        'img/photo/RadiusFan.jpg',
        'img/photo/SIREN_Ramova.jpg',
        'img/photo/ZHU_Lollapalooza.jpg'
    ];
    
    // Function to get a random image from the array
    function getRandomImage() {
        const randomIndex = Math.floor(Math.random() * photoImages.length);
        return photoImages[randomIndex];
    }
    
    // Fetch and decode the selected photo while the menu is still closed.
    const menuItemMap = document.querySelector('.menuUzi__item-map');
    if (!menuItemMap) return;

    const image = new Image();
    image.src = getRandomImage();
    image.decode().then(() => {
        menuItemMap.style.backgroundImage = `url("${image.src}")`;
        menuItemMap.style.backgroundPosition = 'center center';
        menuItemMap.style.opacity = '0.85';
    }, () => {
        // Keep the CSS background if the selected photo fails to load.
    });
});

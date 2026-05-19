using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using PhoneZone.API.Services.Interfaces;

namespace PhoneZone.API.Services.Implementations;

public class ImageService(Cloudinary cloudinary) : IImageService
{
    public async Task<string> UploadImageAsync(IFormFile file)
    {
        if (file.Length == 0)
            throw new ArgumentException("File không hợp lệ.");

        using var stream = file.OpenReadStream();
        var uploadParams = new ImageUploadParams
        {
            File = new FileDescription(file.FileName, stream),
            Folder = "phonezone/products",
            Transformation = new Transformation().Width(800).Height(800).Crop("fill").Quality("auto")
        };

        var result = await cloudinary.UploadAsync(uploadParams);
        return result.SecureUrl.ToString();
    }

    public async Task DeleteImageAsync(string publicId)
    {
        var deleteParams = new DeletionParams(publicId);
        await cloudinary.DestroyAsync(deleteParams);
    }
}

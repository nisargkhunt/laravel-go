package seeders

import (
	"context"

	laravel "go.laravel.com"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database},
}

func database(ctx context.Context) error {
	exists, err := model.Query[models.User]().Where("email", "=", "admin@example.com").Exists(ctx)
	if err != nil {
		return err
	}
	if !exists {
		if _, err := factories.User.Create(ctx, func(user *models.User) {
			user.Name = "Admin User"
			user.Email = "admin@example.com"
			user.Role = models.RoleAdmin
		}); err != nil {
			return err
		}
	}

	userExists, err := model.Query[models.User]().Where("email", "=", "test@example.com").Exists(ctx)
	if err != nil {
		return err
	}
	if !userExists {
		if _, err := factories.User.Create(ctx, func(user *models.User) {
			user.Name = "Test User"
			user.Email = "test@example.com"
		}); err != nil {
			return err
		}
	}

	return nil
}

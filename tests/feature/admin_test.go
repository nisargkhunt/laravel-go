package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/hash"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestGuestsAreRedirectedFromAdmin(t *testing.T) {
	client := tests.New(t)

	client.Get("/admin").AssertRedirect("/login")
	client.Get("/admin/users").AssertRedirect("/login")
}

func TestNonAdminUsersReceiveForbiddenOnAdmin(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).Get("/admin").AssertForbidden()
	client.ActingAs(&user).Get("/admin/users").AssertForbidden()
}

func TestAdminCanSignInAndViewDashboard(t *testing.T) {
	client := tests.New(t)
	hashed, err := hash.Make(client.Context(), "secret123")
	if err != nil {
		t.Fatal(err)
	}

	admin := client.Create(factories.User.State(factories.Admin), func(u *models.User) {
		u.Email = "admin-login@example.com"
		u.Password = hashed
	})

	client.Post("/login", url.Values{
		"email":    {admin.Email},
		"password": {"secret123"},
	}).AssertRedirect("/admin")

	client.Get("/admin").AssertInertia("Admin/Dashboard")
}

func TestAdminCanManageUsers(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User.State(factories.Admin))
	other := client.Create(factories.User)

	client.ActingAs(&admin).
		Get("/admin/users").
		AssertInertia("Admin/Users/Index")

	client.ActingAs(&admin).
		Post("/admin/users", url.Values{
			"name":     {"New Member"},
			"email":    {"member@example.com"},
			"role":     {models.RoleUser},
			"password": {"password123"},
		}).
		AssertRedirect("/admin/users")

	client.AssertDatabaseHas("users", db.Values{
		"name":  "New Member",
		"email": "member@example.com",
		"role":  models.RoleUser,
	})

	client.ActingAs(&admin).
		Put(fmt.Sprintf("/admin/users/%d", other.ID), url.Values{
			"name":  {"Updated User"},
			"email": {other.Email},
			"role":  {models.RoleAdmin},
		}).
		AssertRedirect("/admin/users")

	client.AssertDatabaseHas("users", db.Values{
		"id":   other.ID,
		"name": "Updated User",
		"role": models.RoleAdmin,
	})

	client.ActingAs(&admin).
		Delete(fmt.Sprintf("/admin/users/%d", admin.ID)).
		AssertForbidden()

	client.ActingAs(&admin).
		Delete(fmt.Sprintf("/admin/users/%d", other.ID)).
		AssertRedirect("/admin/users")

	client.AssertDatabaseMissing("users", db.Values{
		"id": other.ID,
	})
}

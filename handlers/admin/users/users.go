package users

import (
	"go.laravel.com/auth"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type UserFilters struct {
	Search string `json:"search"`
	Role   string `json:"role"`
}

type StoreUser struct {
	Name     string `json:"name"`
	Email    string `json:"email" transform:"lowercase"`
	Role     string `json:"role"`
	Password string `json:"password"`
}

func (f *StoreUser) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255), model.Unique[models.User]()),
		rule.Field(&f.Role, rule.Required, rule.In(models.RoleUser, models.RoleAdmin)),
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password),
	)
}

type UpdateUser struct {
	Name     string  `json:"name"`
	Email    string  `json:"email" transform:"lowercase"`
	Role     string  `json:"role"`
	Password *string `json:"password"`
}

func (f *UpdateUser) Rules(r *web.Request) (validation.Rules, error) {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return validation.Rules{}, err
	}

	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255), model.Unique[models.User]().Ignore(user)),
		rule.Field(&f.Role, rule.Required, rule.In(models.RoleUser, models.RoleAdmin)),
		rule.Field(&f.Password, rule.Min(8), hash.Password),
	), nil
}

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.AccessAdmin); err != nil {
		return web.Fail(err)
	}

	var filters UserFilters
	if err := r.QueryInto(&filters); err != nil {
		return web.Fail(err)
	}

	users, err := model.Query[models.User]().
		When(filters.Search != "", func(q *model.Builder[models.User]) *model.Builder[models.User] {
			pattern := "%" + filters.Search + "%"
			return q.WhereGroup(func(g *model.Builder[models.User]) *model.Builder[models.User] {
				return g.Where("name", "like", pattern).OrWhere("email", "like", pattern)
			})
		}).
		When(filters.Role != "" && filters.Role != "all", func(q *model.Builder[models.User]) *model.Builder[models.User] {
			return q.Where("role", "=", filters.Role)
		}).
		Latest("id").
		Paginate(r, r.Page(10))
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Admin/Users/Index", inertia.Props{
		"users":   users.WithQueryString(),
		"filters": filters,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.AccessAdmin); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[StoreUser]()
	if err != nil {
		return web.Fail(err)
	}

	hashed, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	user := models.User{
		Name:     form.Name,
		Email:    form.Email,
		Role:     form.Role,
		Password: hashed,
	}
	if err := model.Create(r, &user); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "User created successfully.")

	return web.RedirectRoute("admin.users.index")
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.AccessAdmin); err != nil {
		return web.Fail(err)
	}

	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[UpdateUser]()
	if err != nil {
		return web.Fail(err)
	}

	user.Name = form.Name
	user.Email = form.Email
	user.Role = form.Role

	if form.Password != nil && *form.Password != "" {
		hashed, err := hash.Make(r, *form.Password)
		if err != nil {
			return web.Fail(err)
		}
		user.Password = hashed
	}

	if err := model.Save(r, &user); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "User updated successfully.")

	return web.RedirectRoute("admin.users.index")
}

func Destroy(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.DeleteUser(&user)); err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &user); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "User deleted successfully.")

	return web.RedirectRoute("admin.users.index")
}

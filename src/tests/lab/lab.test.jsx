import { render, screen } from "@testing-library/react";
import Status from "../lab/Status";
import Heroes from "../lab/Heroes";
import { expect, test, describe } from "vitest";
import userEvent from "@testing-library/user-event";
import { server } from "../lab/mocks/server";
import { http, HttpResponse } from "msw";
describe("Status component", () => {
  test('should render "🔴 Offline" and the toggle button on initial render',  async () => {
   render(<Status/>);
   let statusText=screen.getByText("🔴 Offline");
   let btn=screen.getByRole("button");
   expect(statusText).toBeInTheDocument();
   expect(btn).toBeInTheDocument();
   expect(btn).toHaveTextContent("Toggle Status");
  });

  test('should switch to "🟢 Online" when button is clicked once',  async () => {
   let user = userEvent.setup();
     render(<Status/>);
     let btn=screen.getByRole("button");
    await user.click(btn);
    let statusText=screen.getByText("🟢 Online");
    expect(statusText).toBeInTheDocument();

  });

  test('should switch back to "🔴 Offline" when button is clicked twice', async  () => {
     let user = userEvent.setup();
     render(<Status/>);
     let btn=screen.getByRole("button");
     await user.click(btn);
     await user.click(btn);
     let statusText=screen.getByText("🔴 Offline");
     expect(statusText).toBeInTheDocument();
  });
});
describe("HeroesFromAPI component", () => {

  beforeAll(() => {
    server.listen();
  });
  afterEach(() => {
  server.resetHandlers();
  });
  afterAll(() => {
    server.close();
  });

  test('should display "No heroes available" when API returns an empty list',() => {
    server.use(
      http.get("http://localhost:3000/heroes", () => {
        return HttpResponse.json([], { status: 200 });
      })
    );
    render(<Heroes />);

    let noHeroesText = screen.getByText("No heroes available");
    expect(noHeroesText).toBeInTheDocument();

    let ul= screen.queryByRole("list")
    expect(ul).not.toBeInTheDocument()
  });

  test("should render a list of heroes after successful API fetch",async () => {
    render(<Heroes />);
    let ul= await screen.findByRole("list")
    expect(ul).toBeInTheDocument()
    let listItems = await screen.findAllByRole("listitem");
    expect(listItems).toHaveLength(2);
    expect(listItems[0]).toHaveTextContent("superman: power=12");
    expect(listItems[1]).toHaveTextContent("batman: power=8");

  });

  test("BONUS: should display an error message when API request fails with status 500",async () => {
      server.use(
        http.get("http://localhost:3000/heroes", () => {
          return HttpResponse.json({ error: "Internal Server Error" }, { status: 500 });
        })
      );
      render(<Heroes />);
      let errorMessage = await screen.findByText("Failed to fetch heroes");
      expect(errorMessage).toBeInTheDocument();

      let ul= screen.queryByRole("list")
      expect(ul).not.toBeInTheDocument()
  });
});

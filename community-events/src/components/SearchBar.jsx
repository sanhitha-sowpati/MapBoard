
export default function SearchBar({ searchTerm, setSearchTerm, onSearch, isSearching = false }) {
  return (
    <div className="w-full flex justify-center my-4"
    style={{alignContent:"center",alignItems:"center"}}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSearch();
        }}
        className="flex w-full max-w-xl"
      >
         <input
           type="text"
           placeholder="Search for a city, address, or landmark..."
           value={searchTerm}
           onChange={(e) => setSearchTerm(e.target.value)}
           className="flex-1 p-3 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
           style={{width:"40rem",height:"1.5rem",marginBottom:"10px",alignContent:"center"}}
         />
        <button
          type="submit"
          disabled={isSearching}
          className={`px-5 rounded-r-lg transition-colors ${
            isSearching 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-blue-500 hover:bg-blue-600'
          } text-white`}
          style={{height:"2rem",marginBottom:"10px",width:"6rem",marginLeft:"5px",alignContent:"center"}}
        >
          {isSearching ? 'Searching...' : 'Search'}
        </button>
      </form>
    </div>
  );
}

namespace api.Models.Dtos
{
    public class HistogramDatasetsDto
    {
        public List<string> labels {get; set;}
        public List<int> datasetLow {get; set;}
        public List<int> datasetMedium {get; set;}
        public List<int> datasetHigh {get; set;}
    }
}
